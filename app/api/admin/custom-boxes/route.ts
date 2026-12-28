import { CUSTOMIZER_BOXES, normalizeCustomizerBoxes } from "@/lib/customizer-catalog";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminRequest } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const auth = await verifyAdminRequest(req);
    if (!auth.authorized) return auth.response;

    const boxes = await prisma.customBox.findMany({
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      success: true,
      customBoxes: boxes.length > 0 ? normalizeCustomizerBoxes(boxes) : CUSTOMIZER_BOXES,
    });
  } catch (error: any) {
    console.error("Error in GET /api/admin/custom-boxes:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to fetch custom boxes" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const auth = await verifyAdminRequest(req);
    if (!auth.authorized) return auth.response;

    const body = await req.json();
    const { title, size, capacity, price, image, description, active } = body;

    const id =
      body.id ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const newBox = await prisma.customBox.create({
      data: {
        id,
        title: title.trim(),
        size: size || "8 x 8 x 4 cm",
        capacity: Number(capacity) || 4,
        price: Number(price) || 650,
        image: image || "/uploads/product-1796626526892-93fe7oc.jpg",
        description: description || "Artisanal keepsake box.",
        active: active !== undefined ? Boolean(active) : true,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Custom box "${newBox.title}" added to Neon DB`,
      customBox: newBox,
    });
  } catch (error: any) {
    console.error("Error in POST /api/admin/custom-boxes:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to create custom box" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await verifyAdminRequest(req);
    if (!auth.authorized) return auth.response;

    const body = await req.json();
    const { id, title, size, capacity, price, image, description, active } = body;

    if (!id) {
      return NextResponse.json({ error: "Custom Box ID is required" }, { status: 400 });
    }

    const updateData: any = {};
    if (title) updateData.title = title.trim();
    if (size) updateData.size = size;
    if (capacity !== undefined) updateData.capacity = Number(capacity);
    if (price !== undefined) updateData.price = Number(price);
    if (image) updateData.image = image;
    if (description !== undefined) updateData.description = description;
    if (active !== undefined) updateData.active = Boolean(active);

    const fallback = CUSTOMIZER_BOXES.find((b) => b.id === id);
    const updated = fallback
      ? await prisma.customBox.upsert({
          where: { id },
          update: updateData,
          create: {
            id: fallback.id,
            title: title ? title.trim() : fallback.title,
            size: size || fallback.size,
            capacity: capacity !== undefined ? Number(capacity) : fallback.capacity,
            price: price !== undefined ? Number(price) : fallback.price,
            image: image || fallback.image,
            description: description !== undefined ? description : fallback.description,
            active: active !== undefined ? Boolean(active) : fallback.active,
          },
        })
      : await prisma.customBox.update({
          where: { id },
          data: updateData,
        });

    return NextResponse.json({
      success: true,
      message: `Custom box "${updated.title}" updated`,
      customBox: updated,
    });
  } catch (error: any) {
    console.error("Error in PATCH /api/admin/custom-boxes:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to update custom box" },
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
      return NextResponse.json({ error: "Custom Box ID is required" }, { status: 400 });
    }

    await prisma.customBox.deleteMany({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Custom box deleted successfully",
    });
  } catch (error: any) {
    console.error("Error in DELETE /api/admin/custom-boxes:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to delete custom box" },
      { status: 500 }
    );
  }
}

