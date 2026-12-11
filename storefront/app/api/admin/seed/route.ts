import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const supabase = createSupabaseAdminClient();

    const [catRes, prodRes, banRes, storeRes] = await Promise.all([
      supabase.from("categories").select("id", { count: "exact", head: true }),
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase.from("banners").select("id", { count: "exact", head: true }),
      supabase.from("stores").select("id", { count: "exact", head: true }),
    ]);

    return NextResponse.json({
      ok: true,
      counts: {
        categories: catRes.count ?? 0,
        products: prodRes.count ?? 0,
        banners: banRes.count ?? 0,
        stores: storeRes.count ?? 0,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to verify Supabase catalog";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
