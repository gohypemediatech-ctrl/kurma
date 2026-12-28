import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminRequest } from "@/lib/admin-auth";


export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const auth = await verifyAdminRequest(req);
    if (!auth.authorized) return auth.response;

    const { searchParams } = new URL(req.url);
    const queryId = searchParams.get("id");

    if (queryId) {
      const cleanId = queryId.trim();
      const disc = await prisma.discount.findFirst({
        where: {
          OR: [
            { id: cleanId },
            { title: { equals: cleanId, mode: "insensitive" as const } },
          ],
        },
      });

      if (disc) {
        return NextResponse.json({ success: true, discount: disc });
      }

      return NextResponse.json({ error: "Discount not found" }, { status: 404 });
    }

    const discounts = await prisma.discount.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, discounts });
  } catch (error: any) {
    console.error("Error in GET /api/admin/discounts:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to fetch discounts" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const auth = await verifyAdminRequest(req);
    if (!auth.authorized) return auth.response;

    const body = await req.json();

    const {
      id,
      title,
      subtitle,
      status,
      method,
      eligibility,
      type,
      discountValue,
      minSpend,
      startDate,
      expiryDate,
      maxUses,
      productIds,
    } = body;

    const cleanTitle = (title || "").trim().toUpperCase();
    if (!cleanTitle) {
      return NextResponse.json({ error: "Discount code is required" }, { status: 400 });
    }

    // Check if code or ID already exists in DB
    const existing = await prisma.discount.findFirst({
      where: {
        OR: [
          ...(id ? [{ id }] : []),
          { title: { equals: cleanTitle, mode: "insensitive" as const } },
        ],
      },
    });

    if (existing) {
      // Update existing discount details
      const updated = await prisma.discount.update({
        where: { id: existing.id },
        data: {
          title: cleanTitle,
          subtitle: subtitle || existing.subtitle,
          status: status || existing.status,
          method: method || existing.method,
          eligibility: eligibility || existing.eligibility,
          type: type || existing.type,
          discountValue: discountValue || existing.discountValue,
          minSpend: minSpend !== undefined ? (minSpend ? Number(minSpend) : null) : existing.minSpend,
          startDate: startDate !== undefined ? (startDate || null) : (existing as any).startDate,
          expiryDate: expiryDate !== undefined ? (expiryDate || null) : existing.expiryDate,
          maxUses: maxUses !== undefined ? (maxUses ? Number(maxUses) : null) : existing.maxUses,
          productIds: Array.isArray(productIds) ? productIds : existing.productIds,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Discount code "${updated.title}" updated in database`,
        discount: updated,
      });
    }

    // Create new discount in Neon DB
    const newId = id || `disc-${Date.now()}`;
    const newDiscount = await prisma.discount.create({
      data: {
        id: newId,
        title: cleanTitle,
        subtitle: subtitle || "Promotional coupon",
        status: status || "Active",
        method: method || "Code",
        eligibility: eligibility || "All customers",
        type: type || "Amount off order",
        used: 0,
        discountValue: discountValue || "10%",
        minSpend: minSpend ? Number(minSpend) : null,
        startDate: startDate || null,
        expiryDate: expiryDate || null,
        maxUses: maxUses ? Number(maxUses) : null,
        productIds: Array.isArray(productIds) ? productIds : [],
      },
    });

    return NextResponse.json({
      success: true,
      message: `Discount code "${newDiscount.title}" saved to database`,
      discount: newDiscount,
    });
  } catch (error: any) {
    console.error("Error in POST /api/admin/discounts:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to create discount" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await verifyAdminRequest(req);
    if (!auth.authorized) return auth.response;

    const body = await req.json();
    const {
      id,
      title,
      subtitle,
      status,
      used,
      method,
      eligibility,
      type,
      discountValue,
      minSpend,
      startDate,
      expiryDate,
      maxUses,
      productIds,
    } = body;

    if (!id && !title) {
      return NextResponse.json(
        { error: "Discount ID or code is required to update" },
        { status: 400 }
      );
    }

    const cleanTitle = title ? title.trim().toUpperCase() : undefined;

    // Check if discount exists by id or title
    const existing = await prisma.discount.findFirst({
      where: {
        OR: [
          ...(id ? [{ id }] : []),
          ...(cleanTitle ? [{ title: { equals: cleanTitle, mode: "insensitive" as const } }] : []),
        ],
      },
    });

    const updateData: any = {};
    if (cleanTitle) updateData.title = cleanTitle;
    if (subtitle !== undefined) updateData.subtitle = subtitle;
    if (status) updateData.status = status;
    if (used !== undefined) updateData.used = Number(used);
    if (method) updateData.method = method;
    if (eligibility) updateData.eligibility = eligibility;
    if (type) updateData.type = type;
    if (discountValue) updateData.discountValue = discountValue;
    if (minSpend !== undefined) updateData.minSpend = minSpend ? Number(minSpend) : null;
    if (startDate !== undefined) updateData.startDate = startDate || null;
    if (expiryDate !== undefined) updateData.expiryDate = expiryDate || null;
    if (maxUses !== undefined) updateData.maxUses = maxUses ? Number(maxUses) : null;
    if (Array.isArray(productIds)) updateData.productIds = productIds;

    let updated;
    if (existing) {
      updated = await prisma.discount.update({
        where: { id: existing.id },
        data: updateData,
      });
    } else {
      // If not present in DB, create it seamlessly
      updated = await prisma.discount.create({
        data: {
          id: id || `disc-${Date.now()}`,
          title: cleanTitle || "PROMO",
          subtitle: subtitle || "Promotional coupon",
          status: status || "Active",
          method: method || "Code",
          eligibility: eligibility || "All customers",
          type: type || "Amount off order",
          used: used ? Number(used) : 0,
          discountValue: discountValue || "10%",
          minSpend: minSpend ? Number(minSpend) : null,
          startDate: startDate || null,
          expiryDate: expiryDate || null,
          maxUses: maxUses ? Number(maxUses) : null,
          productIds: Array.isArray(productIds) ? productIds : [],
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: `Discount "${updated.title}" updated successfully`,
      discount: updated,
    });
  } catch (error: any) {
    console.error("Error in PATCH /api/admin/discounts:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to update discount" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const auth = await verifyAdminRequest(req);
    if (!auth.authorized) return auth.response;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Discount ID is required" }, { status: 400 });
    }

    // Find and delete discount by ID or Title
    const existing = await prisma.discount.findFirst({
      where: {
        OR: [
          { id },
          { title: { equals: id, mode: "insensitive" as const } },
        ],
      },
    });

    if (existing) {
      await prisma.discount.delete({
        where: { id: existing.id },
      });
    }

    return NextResponse.json({
      success: true,
      message: `Discount deleted successfully from database`,
    });
  } catch (error: any) {
    console.error("Error in DELETE /api/admin/discounts:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to delete discount" },
      { status: 500 }
    );
  }
}
