import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const CreateReelSchema = z.object({
  title: z.string().trim().min(1),
  priceLabel: z.string().trim().optional(),
  videoUrl: z.string().url(),
  instagramUrl: z
    .string()
    .trim()
    .refine(
      (val) => !val || /^https?:\/\/(www\.)?instagram\.com\/.+/i.test(val) || /^https?:\/\/.+/i.test(val),
      "Enter a valid Instagram URL"
    )
    .optional(),
});

export async function GET() {
  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("reels")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ items: [], error: error.message });
    }

    const items = (data ?? []).map((row) => ({
      id: row.id as string,
      title: row.title as string,
      priceLabel: (row.price_label as string | null) ?? null,
      videoUrl: row.video_url as string,
      instagramUrl: (row.instagram_url as string | null) ?? null,
    }));

    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ items: [] });
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as unknown;
    const parsed = CreateReelSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid reel payload" },
        { status: 400 }
      );
    }

    const r = parsed.data;
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("reels")
      .insert({
        title: r.title,
        price_label: r.priceLabel || null,
        video_url: r.videoUrl,
        instagram_url: r.instagramUrl || null,
      })
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "Failed to save reel" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        item: {
          id: data.id as string,
          title: data.title as string,
          priceLabel: (data.price_label as string | null) ?? null,
          videoUrl: data.video_url as string,
          instagramUrl: (data.instagram_url as string | null) ?? null,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save reel" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing id parameter" }, { status: 400 });
    }

    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from("reels").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ deleted: id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Delete failed" },
      { status: 500 }
    );
  }
}
