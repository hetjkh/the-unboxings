import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/cms/auth";
import { getBrCatalog, seedBrMaterials } from "@/lib/cms/br-queries";
import { getCollection, revalidateBrCatalog } from "@/lib/cms/api";

export const revalidate = 60;

export async function GET() {
  const catalog = await getBrCatalog();
  return NextResponse.json(catalog, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}

export async function POST() {
  try {
    await requireAuth();
    const result = await seedBrMaterials();
    if (result.seeded) {
      await revalidateBrCatalog();
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

/** Wipe BR Materials Mongo collections so admin can start fresh (not Material Library). */
export async function DELETE() {
  try {
    await requireAuth();
    const [categories, products] = await Promise.all([
      getCollection("brCategories"),
      getCollection("brProducts"),
    ]);
    await Promise.all([categories.deleteMany({}), products.deleteMany({})]);
    await revalidateBrCatalog();
    return NextResponse.json({ ok: true, message: "BR Materials catalog cleared" });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
