import { getSupabasePublicClient } from "@/lib/supabase/public";

export interface SiteSettings {
  showRetailStores: boolean;
}

interface SiteSettingsRow {
  show_retail_stores: boolean;
}

/**
 * Fetches site-wide feature toggles from Supabase.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("show_retail_stores")
    .eq("id", "default")
    .maybeSingle();

  if (error || !data) {
    return { showRetailStores: false };
  }

  return {
    showRetailStores: Boolean((data as SiteSettingsRow).show_retail_stores),
  };
}
