import { NextResponse } from "next/server";
import categoriesData from "@/data/categories.json";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { CategorySchema, type Category } from "@/types";

export async function GET() {
  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("name", { ascending: true });

    if (error || !data || data.length === 0) {
      return NextResponse.json({
        items: categoriesData as Category[],
        source: "mock",
      });
    }

    const items: Category[] = data.map((row) => ({
      id: row.id as string,
      slug: row.slug as string,
      name: row.name as string,
      description: row.description as string,
      image: row.image as string,
      productCount: Number(row.product_count ?? 0),
    }));

    return NextResponse.json({ items, source: "supabase" });
  } catch {
    return NextResponse.json({
      items: categoriesData as Category[],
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
    const parsed = CategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid category payload" },
        { status: 400 }
      );
    }

    const c = parsed.data;
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from("categories").upsert(
      {
        id: c.id,
        slug: c.slug,
        name: c.name,
        description: c.description,
        image: c.image,
        product_count: c.productCount,
      },
      { onConflict: "id" }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ item: c }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save category" },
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
    const { error } = await supabase.from("categories").delete().eq("id", id);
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
