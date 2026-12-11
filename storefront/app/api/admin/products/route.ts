import { NextResponse } from "next/server";
import productsData from "@/data/products.json";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { ProductSchema, type Product } from "@/types";

export async function GET() {
  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return NextResponse.json({
        items: productsData as Product[],
        source: "mock",
      });
    }

    const items: Product[] = data.map((row) => ({
      id: row.id as string,
      slug: row.slug as string,
      name: row.name as string,
      description: row.description as string,
      price: Number(row.price),
      mrp: Number(row.mrp),
      discountPercent: Number(row.discount_percent ?? 0),
      images: (row.images as string[]) ?? [],
      category: row.category as string,
      subCategory: row.sub_category as string,
      sizes: (row.sizes as Product["sizes"]) ?? [],
      colors: (row.colors as Product["colors"]) ?? [],
      fabric: row.fabric as string,
      fit: row.fit as string,
      rating: Number(row.rating ?? 4.5),
      tags: (row.tags as string[]) ?? [],
      isNew: Boolean(row.is_new),
      isBestseller: Boolean(row.is_bestseller),
    }));

    return NextResponse.json({ items, source: "supabase" });
  } catch {
    return NextResponse.json({
      items: productsData as Product[],
      source: "mock",
    });
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as unknown;
    const parsed = ProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid product payload" },
        { status: 400 }
      );
    }

    const p = parsed.data;
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from("products").upsert(
      {
        id: p.id,
        slug: p.slug,
        name: p.name,
        description: p.description,
        price: p.price,
        mrp: p.mrp,
        discount_percent: p.discountPercent,
        images: p.images,
        category: p.category,
        sub_category: p.subCategory,
        sizes: p.sizes,
        colors: p.colors,
        fabric: p.fabric,
        fit: p.fit,
        rating: p.rating,
        tags: p.tags,
        is_new: p.isNew,
        is_bestseller: p.isBestseller,
      },
      { onConflict: "id" }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ item: p }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save product" },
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
    const { error } = await supabase.from("products").delete().eq("id", id);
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
