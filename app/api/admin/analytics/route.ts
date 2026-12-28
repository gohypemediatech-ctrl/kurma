import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminRequest } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const auth = await verifyAdminRequest(req);
    if (!auth.authorized) return auth.response;

    const [orders, products, users] = await Promise.all([
      prisma.order.findMany({
        where: { isDraft: false, isAbandoned: false },
        include: { items: true },
      }),
      prisma.product.findMany(),
      prisma.user.findMany({ select: { id: true, email: true } }),
    ]);

    const paidOrders = orders.filter((o) => o.paymentStatus === "Paid");
    const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalOrders = orders.length;
    const avgOrderValue = paidOrders.length > 0 ? Math.round(totalRevenue / paidOrders.length) : 0;

    // Real returning customer rate based on email/phone/name appearing in > 1 order
    const customerCounts = new Map<string, number>();
    for (const order of orders) {
      const key = (order.customerEmail || order.customerPhone || order.customerName || "").trim().toLowerCase();
      if (!key) continue;
      customerCounts.set(key, (customerCounts.get(key) || 0) + 1);
    }
    const uniqueCustomers = customerCounts.size;
    const returningCustomers = Array.from(customerCounts.values()).filter((c) => c > 1).length;
    const returnCustomerRate =
      uniqueCustomers > 0 ? `${Math.round((returningCustomers / uniqueCustomers) * 100)}%` : "0%";

    return NextResponse.json({
      success: true,
      analytics: {
        totalRevenue,
        totalOrders,
        avgOrderValue,
        totalProducts: products.length,
        totalPatrons: users.length,
        growthPercentage: null,
        returnCustomerRate,
      },
    });
  } catch (error: any) {
    console.error("Error in GET /api/admin/analytics:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}
