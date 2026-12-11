import categoriesData from "@/data/categories.json";
import type { Category } from "@/types";
import { simulateLatency } from "./delay";

const categories = categoriesData as Category[];

/**
 * Fetches all storefront product categories.
 */
export async function getCategories(): Promise<Category[]> {
  await simulateLatency();
  return categories;
}

/**
 * Fetches a single category by slug.
 */
export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  await simulateLatency();
  return categories.find((c) => c.slug === slug) ?? null;
}
