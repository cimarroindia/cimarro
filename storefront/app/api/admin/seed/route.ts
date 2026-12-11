import { NextResponse } from "next/server";
import bannersData from "@/data/banners.json";
import categoriesData from "@/data/categories.json";
import productsData from "@/data/products.json";
import storesData from "@/data/stores.json";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { Banner, Category, Product, StoreLocation } from "@/types";

export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const supabase = createSupabaseAdminClient();

    const categories = (categoriesData as Category[]).map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      image: c.image,
      product_count: c.productCount,
    }));

    const products = (productsData as Product[]).map((p) => ({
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
    }));

    const banners = (bannersData as Banner[]).map((b, idx) => ({
      id: b.id,
      variant: b.variant,
      eyebrow: b.eyebrow ?? null,
      title: b.title,
      subtitle: b.subtitle,
      cta_label: b.ctaLabel,
      cta_href: b.ctaHref,
      image: b.image,
      mobile_image: b.mobileImage ?? null,
      accent_color: b.accentColor ?? null,
      sort_order: idx + 1,
    }));

    const stores = (storesData as StoreLocation[]).map((s) => ({
      id: s.id,
      name: s.name,
      city: s.city,
      state: s.state,
      address: s.address,
      pincode: s.pincode,
      phone: s.phone,
      hours: s.hours,
      is_flagship: s.isFlagship,
      lat: s.lat,
      lng: s.lng,
    }));

    const coupons = [
      {
        code: "WELCOME10",
        title: "10% Off",
        description: "Get 10% off your entire bag.",
        type: "percent",
        value: 10,
        min_subtotal: 0,
      },
      {
        code: "FLAT200",
        title: "Flat ₹200 Off",
        description: "Save ₹200 on orders of ₹999 or more.",
        type: "flat",
        value: 200,
        min_subtotal: 999,
      },
    ];

    const catRes = await supabase
      .from("categories")
      .upsert(categories, { onConflict: "id" });
    if (catRes.error) {
      return NextResponse.json({ error: catRes.error.message }, { status: 500 });
    }

    const prodRes = await supabase
      .from("products")
      .upsert(products, { onConflict: "id" });
    if (prodRes.error) {
      return NextResponse.json({ error: prodRes.error.message }, { status: 500 });
    }

    const banRes = await supabase
      .from("banners")
      .upsert(banners, { onConflict: "id" });
    if (banRes.error) {
      return NextResponse.json({ error: banRes.error.message }, { status: 500 });
    }

    const storeRes = await supabase
      .from("stores")
      .upsert(stores, { onConflict: "id" });
    if (storeRes.error) {
      return NextResponse.json({ error: storeRes.error.message }, { status: 500 });
    }

    const couponRes = await supabase
      .from("coupons")
      .upsert(coupons, { onConflict: "code" });
    if (couponRes.error) {
      return NextResponse.json({ error: couponRes.error.message }, { status: 500 });
    }

    return NextResponse.json({
      seeded: {
        categories: categories.length,
        products: products.length,
        banners: banners.length,
        stores: stores.length,
        coupons: coupons.length,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Seed failed" },
      { status: 500 }
    );
  }
}
