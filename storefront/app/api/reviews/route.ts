import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const CreateReviewSchema = z.object({
  productId: z.string().min(1),
  authorName: z.string().trim().min(2),
  city: z.string().trim().optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2),
  comment: z.string().trim().min(4),
  photoUrl: z.string().url().optional(),
  videoUrl: z.string().url().optional(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");
    const videoOnly = searchParams.get("videoOnly") === "1";

    const supabase = createSupabaseAdminClient();
    let query = supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (productId) {
      query = query.eq("product_id", productId);
    }
    if (videoOnly) {
      query = query.not("video_url", "is", null);
    }

    const { data, error } = await query.limit(50);
    if (error) {
      return NextResponse.json({ items: [], error: error.message });
    }

    const items = (data ?? []).map((row) => ({
      id: row.id as string,
      productId: row.product_id as string,
      authorName: row.author_name as string,
      city: row.city as string,
      rating: Number(row.rating),
      title: row.title as string,
      comment: row.comment as string,
      photoUrl: (row.photo_url as string | null) ?? null,
      videoUrl: (row.video_url as string | null) ?? null,
      helpfulCount: Number(row.helpful_count ?? 0),
      isVerified: Boolean(row.is_verified),
      createdAt: new Date(row.created_at as string).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    }));

    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ items: [] });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = CreateReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid review payload" },
        { status: 400 }
      );
    }

    const r = parsed.data;
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("reviews")
      .insert({
        product_id: r.productId,
        author_name: r.authorName,
        city: r.city || "India",
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        photo_url: r.photoUrl ?? null,
        video_url: r.videoUrl ?? null,
      })
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "Could not save review" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        item: {
          id: data.id as string,
          productId: data.product_id as string,
          authorName: data.author_name as string,
          city: data.city as string,
          rating: Number(data.rating),
          title: data.title as string,
          comment: data.comment as string,
          photoUrl: (data.photo_url as string | null) ?? null,
          videoUrl: (data.video_url as string | null) ?? null,
          helpfulCount: Number(data.helpful_count ?? 0),
          isVerified: Boolean(data.is_verified),
          createdAt: new Date(data.created_at as string).toLocaleDateString(
            "en-IN",
            { day: "2-digit", month: "short", year: "numeric" }
          ),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit review" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const { reviewId } = (await request.json()) as { reviewId?: string };
    if (!reviewId) {
      return NextResponse.json({ error: "Missing reviewId" }, { status: 400 });
    }

    const supabase = createSupabaseAdminClient();
    const { data: existing } = await supabase
      .from("reviews")
      .select("helpful_count")
      .eq("id", reviewId)
      .single();

    if (!existing) {
      return NextResponse.json({ ok: true });
    }

    await supabase
      .from("reviews")
      .update({ helpful_count: Number(existing.helpful_count ?? 0) + 1 })
      .eq("id", reviewId);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false });
  }
}
