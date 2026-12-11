import { getSupabasePublicClient } from "@/lib/supabase/public";

export interface ReelRecord {
  id: string;
  title: string;
  priceLabel: string | null;
  videoUrl: string;
  instagramUrl: string | null;
}

interface ReelRow {
  id: string;
  title: string;
  price_label: string | null;
  video_url: string;
  instagram_url: string | null;
}

/**
 * Fetches active shoppable video reels from Supabase.
 */
export async function getReels(): Promise<ReelRecord[]> {
  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("reels")
    .select("id, title, price_label, video_url, instagram_url")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return (data as ReelRow[]).map((row) => ({
    id: row.id,
    title: row.title,
    priceLabel: row.price_label,
    videoUrl: row.video_url,
    instagramUrl: row.instagram_url,
  }));
}
