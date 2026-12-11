import {
  getSupabasePublicClient,
  mapCategoryRow,
  type CategoryRow,
} from "@/lib/supabase/public";
import type { Category } from "@/types";

/**
 * Fetches all storefront product categories from Supabase.
 */
export async function getCategories(): Promise<Category[]> {
  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name, description, image, product_count")
    .order("name", { ascending: true });

  if (error || !data) {
    return [];
  }

  return (data as CategoryRow[]).map(mapCategoryRow);
}

/**
 * Fetches a single category by slug from Supabase.
 */
export async function getCategoryBySlug(
  slug: string
): Promise<Category | null> {
  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name, description, image, product_count")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return mapCategoryRow(data as CategoryRow);
}
