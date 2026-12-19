import { cache } from "react";
import { unstable_cache } from "next/cache";
import { getDb, isMongoConfigured } from "../mongodb";
import { brMaterialCategories, brMaterialProducts } from "../../app/data/brMaterials";
import { serializeDoc } from "./serialize";
import { slugify } from "./rich-text";
import type { BrCatalogData, BrCategory, BrProduct } from "./types";
import { BR_CATALOG_CACHE_TAG, CMS_CACHE_REVALIDATE_SECONDS } from "./cache-tags";
import { repairProductCategorySlugs } from "./slugs";

function nowIso(): string {
  return new Date().toISOString();
}

function staticBrCatalog(): BrCatalogData {
  const timestamp = nowIso();

  const categories: BrCategory[] = brMaterialCategories.map((category, index) => ({
    _id: `static-br-${category.slug}`,
    name: category.name,
    slug: category.slug,
    image: category.image,
    description: category.description,
    headerImageFit: "cover",
    sortOrder: index,
    featuredInNav: index < 4,
    createdAt: timestamp,
    updatedAt: timestamp,
  }));

  const products: BrProduct[] = brMaterialProducts.map((product, index) => ({
    _id: `static-br-${product.category}-${slugify(product.name)}`,
    name: product.name,
    categorySlug: product.category,
    image: product.image,
    description: product.description,
    sortOrder: index,
    createdAt: timestamp,
    updatedAt: timestamp,
  }));

  return { categories, products };
}

async function loadBrCatalogFromSource(): Promise<BrCatalogData> {
  if (!isMongoConfigured()) {
    return staticBrCatalog();
  }

  try {
    const db = await getDb();
    const [categoryCount, productCount] = await Promise.all([
      db.collection("brCategories").countDocuments(),
      db.collection("brProducts").countDocuments(),
    ]);

    if (categoryCount === 0) {
      return staticBrCatalog();
    }

    const [categories, products] = await Promise.all([
      db.collection("brCategories").find().sort({ sortOrder: 1, name: 1 }).toArray(),
      productCount === 0
        ? Promise.resolve([])
        : db.collection("brProducts").find().sort({ sortOrder: 1, name: 1 }).toArray(),
    ]);

    const serializedCategories = categories.map((doc) => serializeDoc(doc) as unknown as BrCategory);
    const serializedProducts = products.map((doc) => serializeDoc(doc) as unknown as BrProduct);

    return {
      categories: serializedCategories,
      products: await repairProductCategorySlugs("brProducts", serializedProducts, serializedCategories),
    };
  } catch {
    return staticBrCatalog();
  }
}

const getCachedBrCatalog = unstable_cache(loadBrCatalogFromSource, ["cms-br-catalog"], {
  revalidate: CMS_CACHE_REVALIDATE_SECONDS,
  tags: [BR_CATALOG_CACHE_TAG],
});

export const getBrCatalog = cache(async (): Promise<BrCatalogData> => getCachedBrCatalog());

export async function getBrCategoryBySlug(slug: string): Promise<BrCategory | undefined> {
  const catalog = await getBrCatalog();
  return catalog.categories.find((category) => category.slug === slug);
}

export async function getBrProductById(id: string): Promise<BrProduct | undefined> {
  const catalog = await getBrCatalog();
  return catalog.products.find((product) => product._id === id);
}

/** Seed By Materials categories (Acrylic, Wood, …) when brCategories is empty. Products stay empty for admin. */
export async function seedBrMaterials(): Promise<{ seeded: boolean; message: string }> {
  if (!isMongoConfigured()) {
    return { seeded: false, message: "MongoDB is not configured" };
  }

  const db = await getDb();
  const categoryCount = await db.collection("brCategories").countDocuments();
  if (categoryCount > 0) {
    return { seeded: false, message: "By Materials categories already exist" };
  }

  const catalog = staticBrCatalog();
  if (catalog.categories.length === 0) {
    return { seeded: false, message: "No By Materials categories defined in seed data" };
  }

  const timestamp = nowIso();
  await db.collection("brCategories").insertMany(
    catalog.categories.map(({ _id, ...category }) => ({
      ...category,
      createdAt: timestamp,
      updatedAt: timestamp,
    })),
  );

  return {
    seeded: true,
    message: `Imported ${catalog.categories.length} By Materials categories. Add products in Admin → By Mat. Products.`,
  };
}
