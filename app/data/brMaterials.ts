/**
 * Static fallback for BR Materials when Mongo has no categories yet.
 * Keep empty — categories and products are managed in admin (same as Collections).
 */
export const brMaterialCategories: readonly {
  name: string;
  slug: string;
  image: string;
  description: string;
}[] = [];

export const brMaterialProducts: readonly {
  name: string;
  category: string;
  image: string;
  description: string;
}[] = [];
