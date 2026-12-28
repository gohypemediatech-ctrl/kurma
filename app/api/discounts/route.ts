import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkDiscountAvailability } from "@/lib/discount-status";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await prisma.discount.findMany({
      where: { status: { in: ["Active", "Scheduled"] } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        subtitle: true,
        status: true,
        method: true,
        eligibility: true,
        type: true,
        discountValue: true,
        minSpend: true,
        startDate: true,
        expiryDate: true,
        maxUses: true,
        used: true,
        productIds: true,
      },
    });

    const now = new Date();
    const discounts = rows
      .filter((d) => checkDiscountAvailability(d, now).available)
      .map(({ maxUses: _maxUses, used: _used, ...publicFields }) => publicFields);

    return NextResponse.json({ success: true, discounts });
  } catch (error) {
    console.error("Error in GET /api/discounts:", error);
    return NextResponse.json({ success: false, discounts: [] }, { status: 500 });
  }
}
