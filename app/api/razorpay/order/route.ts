import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { success: false, error: "Razorpay keys are not configured" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const savedOrder = typeof body.orderId === "string" ? await prisma.order.findUnique({ where: { id: body.orderId } }) : null;
    if (!savedOrder || savedOrder.paymentStatus !== "Pending" || savedOrder.paymentMethod === "Cash on Delivery") {
      return NextResponse.json({ error: "Invalid pending order" }, { status: 400 });
    }
    const amount = savedOrder.totalAmount * 100;
    const currency = "INR";
    const receipt = savedOrder.id;
    if (!Number.isSafeInteger(amount) || amount < 100) {
      return NextResponse.json({ error: "Online payment requires at least ?1." }, { status: 400 });
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ amount, currency, receipt, notes: { localOrderId: savedOrder.id } }),
    });

    const data = await response.json();
    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: data.error?.description || "Failed to create Razorpay order" },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      order: data,
      keyId,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
