import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/cms/auth";
import { getCollection, jsonError, mapDoc, revalidateBrCatalog } from "@/lib/cms/api";
import { seedBrMaterials } from "@/lib/cms/br-queries";
import { slugify } from "@/lib/cms/rich-text";
import { PLACEHOLDER_IMAGE } from "@/lib/cms/placeholders";
import type { BrCategoryInput } from "@/lib/cms/types";

export async function GET() {
  try {
    const collection = await getCollection("brCategories");
    let categories = await collection.find().sort({ sortOrder: 1, name: 1 }).toArray();

    // Auto-import the 12 material categories when Mongo is empty so admin product forms work.
    if (categories.length === 0) {
      const seeded = await seedBrMaterials();
      if (seeded.seeded) {
        await revalidateBrCatalog();
        categories = await collection.find().sort({ sortOrder: 1, name: 1 }).toArray();
      }
    }

    return NextResponse.json(categories.map(mapDoc));
  } catch (error) {
    console.error("GET /api/cms/br-categories failed:", error);
    return jsonError("Failed to load BR Materials categories", 500);
  }
}

export async function POST(request: Request) {
  try {
    await requireAuth();
    const body = (await request.json()) as Partial<BrCategoryInput>;
    if (!body.name?.trim()) return jsonError("Name is required");
    if (!body.description?.trim()) return jsonError("Description is required");

    const slug = slugify(body.slug?.trim() || body.name);
    if (!slug) return jsonError("Could not create a valid slug from the name");

    const timestamp = new Date().toISOString();
    const doc = {
      name: body.name.trim(),
      slug,
      image: body.image?.trim() || PLACEHOLDER_IMAGE,
      description: body.description.trim(),
      headerImageFit: body.headerImageFit === "contain" ? "contain" : "cover",
      sortOrder: Number.isFinite(body.sortOrder) ? Number(body.sortOrder) : 0,
      featuredInNav: Boolean(body.featuredInNav),
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    const collection = await getCollection("brCategories");
    const existing = await collection.findOne({ slug });
    if (existing) return jsonError("A category with this slug already exists");

    const result = await collection.insertOne(doc);
    await revalidateBrCatalog();
    return NextResponse.json(mapDoc({ ...doc, _id: result.insertedId }));
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return jsonError("Failed to create BR Materials category", 500);
  }
}
