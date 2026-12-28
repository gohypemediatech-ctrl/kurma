import { prisma } from "@/lib/prisma";
import { after, NextRequest, NextResponse } from "next/server";
import { deliverEmail, sendOrderConfirmation } from "@/lib/email";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { success: false, error: "Razorpay secret is not configured" },
        { status: 500 }
      );
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();

    if (![razorpay_order_id, razorpay_payment_id, razorpay_signature].every((value) => typeof value === "string" && value.length > 0) || !/^[a-f0-9]{64}$/i.test(razorpay_signature)) {
      return NextResponse.json(
        { success: false, error: "Missing Razorpay payment verification fields" },
        { status: 400 }
      );
    }

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const isValid = crypto.timingSafeEqual(Buffer.from(expectedSignature, "hex"), Buffer.from(razorpay_signature, "hex"));

    if (!isValid) {
      return NextResponse.json(
        { success: false, error: "Invalid payment signature" },
        { status: 400 }
      );
    }

    const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${keySecret}`).toString("base64");
    const headers = { Authorization: `Basic ${auth}` };
    const gatewayResponse = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(razorpay_order_id)}`, { headers });
    const gateway = await gatewayResponse.json();
    if (!gatewayResponse.ok || !gateway.notes?.localOrderId) throw new Error("Payment order could not be verified.");
    const order = await prisma.order.findUnique({ where: { id: gateway.notes.localOrderId } });
    if (!order || gateway.amount !== order.totalAmount * 100 || gateway.currency !== "INR") throw new Error("Payment does not match the order.");
    const paymentResponse = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpay_payment_id)}`, { headers });
    let payment = await paymentResponse.json();
    if (!paymentResponse.ok || payment.order_id !== gateway.id || payment.amount !== gateway.amount || payment.currency !== "INR") throw new Error("Payment does not match the order.");
    if (payment.status === "authorized") {
      const capture = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpay_payment_id)}/capture`, {
        method: "POST", headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ amount: gateway.amount, currency: "INR" }),
      });
      payment = await capture.json();
    }
    if (payment.status !== "captured") throw new Error("Payment is not captured yet. Please contact support before paying again.");
    const updated = await prisma.order.updateMany({ where: { id: order.id, paymentStatus: { not: "Paid" } }, data: {
      notes: `${order.notes || ""}\nRazorpay order: ${razorpay_order_id}; payment: ${razorpay_payment_id}`,
      paymentStatus: "Paid", fulfillmentStatus: "Confirmed",
    } });
    const confirmed = await prisma.order.findUniqueOrThrow({ where: { id: order.id }, include: { items: true } });
    if (updated.count === 1) {
      after(() => deliverEmail("order", confirmed.id, () => sendOrderConfirmation(confirmed)));
    }

    return NextResponse.json({
      success: true,
      verified: true,
      order: confirmed,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Verification failed" },
      { status: 500 }
    );
  }
}
