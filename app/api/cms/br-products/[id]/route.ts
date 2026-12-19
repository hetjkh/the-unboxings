import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/cms/auth";
import { getCollection, jsonError, mapDoc, revalidateBrCatalog } from "@/lib/cms/api";
import { toObjectId } from "@/lib/cms/serialize";
import type { BrProductInput } from "@/lib/cms/types";
import { isValidSlug, normalizeIncomingCategorySlug } from "@/lib/cms/slugs";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: RouteContext) {
  try {
    await requireAuth();
    const { id } = await context.params;
    const body = (await request.json()) as Partial<BrProductInput>;
    const collection = await getCollection("brProducts");

    const categorySlug =
      body.categorySlug !== undefined ? normalizeIncomingCategorySlug(body.categorySlug) : undefined;
    if (categorySlug !== undefined && !isValidSlug(categorySlug)) {
      return jsonError("Category slug is invalid");
    }

    const update = {
      ...(body.name !== undefined ? { name: body.name.trim() } : {}),
      ...(categorySlug !== undefined ? { categorySlug } : {}),
      ...(body.image !== undefined ? { image: body.image.trim() } : {}),
      ...(body.description !== undefined ? { description: body.description.trim() } : {}),
      ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
      updatedAt: new Date().toISOString(),
    };

    const result = await collection.findOneAndUpdate(
      { _id: toObjectId(id) },
      { $set: update },
      { returnDocument: "after" },
    );

    if (!result) return jsonError("Product not found", 404);
    await revalidateBrCatalog();
    return NextResponse.json(mapDoc(result));
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return jsonError("Failed to update BR Materials product", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    await requireAuth();
    const { id } = await context.params;
    const collection = await getCollection("brProducts");
    const result = await collection.deleteOne({ _id: toObjectId(id) });
    if (!result.deletedCount) return jsonError("Product not found", 404);
    await revalidateBrCatalog();
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return jsonError("Failed to delete BR Materials product", 500);
  }
}
