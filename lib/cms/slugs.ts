import { ObjectId } from "mongodb";
import { getDb, isMongoConfigured } from "../mongodb";
import { plainTextFromRich, slugify } from "./rich-text";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

type CategoryLike = {
  slug: string;
  name: string;
  description?: string;
};

type ProductLike = {
  _id: string;
  categorySlug: string;
};

export function isValidSlug(value: string | undefined | null): boolean {
  return Boolean(value && SLUG_PATTERN.test(value));
}

export function normalizeIncomingCategorySlug(value: string): string {
  const trimmed = value.trim();
  if (isValidSlug(trimmed)) return trimmed;
  return slugify(trimmed.replace(/^\/+/, ""));
}

/** Map a stored category value onto a real kebab-case category slug. */
export function resolveCategorySlug(raw: string | undefined, categories: CategoryLike[]): string | null {
  const value = (raw ?? "").trim();
  if (!value) return null;

  const validSlugs = new Set(categories.filter((category) => isValidSlug(category.slug)).map((category) => category.slug));
  if (validSlugs.has(value)) return value;

  const stripped = value.replace(/^\/+/, "").trim();
  const candidates = [stripped, slugify(stripped), slugify(value)];
  for (const candidate of candidates) {
    if (validSlugs.has(candidate)) return candidate;
  }

  const nameMatch = categories.find(
    (category) => isValidSlug(category.slug) && slugify(plainTextFromRich(category.name)) === slugify(stripped),
  );
  if (nameMatch) return nameMatch.slug;

  const descriptionMatch = categories.find((category) => {
    if (!isValidSlug(category.slug) || !category.description) return false;
    const description = plainTextFromRich(category.description);
    return description === value || description === stripped;
  });
  if (descriptionMatch) return descriptionMatch.slug;

  return null;
}

export function withResolvedCategorySlugs<T extends ProductLike>(products: T[], categories: CategoryLike[]): T[] {
  return products.map((product) => {
    const resolved = resolveCategorySlug(product.categorySlug, categories);
    return resolved && resolved !== product.categorySlug ? { ...product, categorySlug: resolved } : product;
  });
}

async function persistCategorySlugFixes(
  collectionName: "products" | "brProducts",
  products: ProductLike[],
  categories: CategoryLike[],
): Promise<void> {
  if (!isMongoConfigured()) return;

  const repairs = products.flatMap((product) => {
    const resolved = resolveCategorySlug(product.categorySlug, categories);
    if (!resolved || resolved === product.categorySlug || !ObjectId.isValid(product._id)) return [];
    return [{ id: product._id, categorySlug: resolved }];
  });

  if (!repairs.length) return;

  const db = await getDb();
  const timestamp = new Date().toISOString();
  await Promise.all(
    repairs.map((repair) =>
      db.collection(collectionName).updateOne(
        { _id: new ObjectId(repair.id) },
        { $set: { categorySlug: repair.categorySlug, updatedAt: timestamp } },
      ),
    ),
  );
}

export async function repairProductCategorySlugs<T extends ProductLike>(
  collectionName: "products" | "brProducts",
  products: T[],
  categories: CategoryLike[],
): Promise<T[]> {
  try {
    await persistCategorySlugFixes(collectionName, products, categories);
  } catch {
    // Keep serving resolved slugs even if the CMS write fails.
  }
  return withResolvedCategorySlugs(products, categories);
}
