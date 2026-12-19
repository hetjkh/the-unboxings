import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/cms/auth";
import { getCollection, jsonError, mapDoc, revalidateCatalog } from "@/lib/cms/api";
import { PLACEHOLDER_IMAGE } from "@/lib/cms/placeholders";
import type { ProductInput } from "@/lib/cms/types";
import { isValidSlug, normalizeIncomingCategorySlug } from "@/lib/cms/slugs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const categorySlug = searchParams.get("category");
  const { getCatalog } = await import("@/lib/cms/queries");
  const catalog = await getCatalog();
  const products = categorySlug
    ? catalog.products.filter((product) => product.categorySlug === categorySlug)
    : catalog.products;
  return NextResponse.json(products);
}

export async function POST(request: Request) {
  try {
    await requireAuth();
    const body = (await request.json()) as Partial<ProductInput>;
    if (!body.name?.trim()) return jsonError("Name is required");
    if (!body.categorySlug?.trim()) return jsonError("Category is required");
    if (!body.description?.trim()) return jsonError("Description is required");

    const categorySlug = normalizeIncomingCategorySlug(body.categorySlug);
    if (!isValidSlug(categorySlug)) return jsonError("Category slug is invalid");

    const timestamp = new Date().toISOString();
    const doc = {
      name: body.name.trim(),
      categorySlug,
      image: body.image?.trim() || PLACEHOLDER_IMAGE,
      description: body.description.trim(),
      sortOrder: Number.isFinite(body.sortOrder) ? Number(body.sortOrder) : 0,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    const collection = await getCollection("products");
    const result = await collection.insertOne(doc);
    await revalidateCatalog();
    return NextResponse.json(mapDoc({ ...doc, _id: result.insertedId }));
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return jsonError("Failed to create product", 500);
  }
}
