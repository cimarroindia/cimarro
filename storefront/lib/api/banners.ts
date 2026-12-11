import {
  getSupabasePublicClient,
  mapBannerRow,
  mapStoreRow,
  type BannerRow,
  type StoreRow,
} from "@/lib/supabase/public";
import type { Banner, StoreLocation } from "@/types";

/**
 * Fetches hero carousel banners from Supabase.
 */
export async function getHeroBanners(): Promise<Banner[]> {
  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("banners")
    .select(
      "id, variant, eyebrow, title, subtitle, cta_label, cta_href, image, mobile_image, accent_color"
    )
    .eq("variant", "hero")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !data) {
    return [];
  }

  return (data as BannerRow[]).map(mapBannerRow);
}

/**
 * Fetches promotional banners from Supabase.
 */
export async function getPromoBanners(): Promise<Banner[]> {
  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("banners")
    .select(
      "id, variant, eyebrow, title, subtitle, cta_label, cta_href, image, mobile_image, accent_color"
    )
    .eq("variant", "promo")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !data) {
    return [];
  }

  return (data as BannerRow[]).map(mapBannerRow);
}

/**
 * Fetches retail store locations from Supabase, optionally filtered by city.
 */
export async function getStores(city?: string): Promise<StoreLocation[]> {
  const supabase = getSupabasePublicClient();
  let query = supabase
    .from("stores")
    .select(
      "id, name, city, state, address, pincode, phone, hours, is_flagship, lat, lng"
    )
    .order("is_flagship", { ascending: false });

  if (city && city.trim().length > 0) {
    query = query.ilike("city", city.trim());
  }

  const { data, error } = await query;
  if (error || !data) {
    return [];
  }

  return (data as StoreRow[]).map(mapStoreRow);
}
