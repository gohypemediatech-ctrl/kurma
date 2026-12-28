import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CUSTOMIZER_BOXES, getCustomizerGoodies, normalizeCustomizerBoxes } from "@/lib/customizer-catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [dbBoxes, dbProducts] = await Promise.all([
      prisma.customBox.findMany({
        orderBy: { createdAt: "asc" },
      }),
      prisma.product.findMany({
        select: { id: true, name: true, price: true, image: true, description: true, stock: true },
      }),
    ]);

    const customBoxes = dbBoxes.length > 0 ? normalizeCustomizerBoxes(dbBoxes) : CUSTOMIZER_BOXES;
    const goodies = getCustomizerGoodies(dbProducts);

    return NextResponse.json({ success: true, customBoxes, goodies });
  } catch (error) {
    console.warn("DB fetch failed in GET /api/customizer, falling back to defaults:", error);
    return NextResponse.json({
      success: true,
      customBoxes: CUSTOMIZER_BOXES,
      goodies: getCustomizerGoodies(),
    });
  }
}
