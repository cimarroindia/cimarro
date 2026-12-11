"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Database,
  ExternalLink,
  Film,
  FolderPlus,
  LayoutGrid,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  Trash2,
  Upload,
  UploadCloud,
  X,
} from "lucide-react";
import { adminConfig } from "@/config/admin";
import type { ReviewItem } from "@/lib/api/reviews";
import type { ReelItem } from "@/components/home/ShopTheLookReels";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Category, Product, SizeCode } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SearchBar } from "@/components/shared/SearchBar";
import { useToast } from "@/components/shared/ToastProvider";

const TOP_SIZES: SizeCode[] = ["XS", "S", "M", "L", "XL", "XXL"];
const BOTTOM_SIZES: SizeCode[] = ["28", "30", "32", "34", "36"];
const BOTTOM_SLUGS = new Set(["trousers", "denim", "chinos", "shorts"]);

const COLOR_PRESETS = [
  { name: "Obsidian Black", hex: "#111111" },
  { name: "Chalk White", hex: "#F5F5F3" },
  { name: "Slate Navy", hex: "#1F2A3C" },
  { name: "Olive Moss", hex: "#4B563C" },
  { name: "Warm Sand", hex: "#D8CBB8" },
  { name: "Terracotta", hex: "#E8552D" },
] as const;

const navIcons: Record<string, React.ElementType> = {
  overview: Database,
  catalog: UploadCloud,
  inventory: Package,
  categories: LayoutGrid,
  reels: Film,
  reviews: MessageSquare,
};

function toSlug(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function uploadImageFile(
  file: File,
  folder: "products" | "categories" | "reviews" | "reels"
): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  });

  const data = (await res.json()) as { publicUrl?: string; error?: string };
  if (!res.ok || !data.publicUrl) {
    throw new Error(data.error ?? "Upload failed");
  }
  return data.publicUrl;
}

/**
 * Protected Seller-Hub style Admin Dashboard for Cimarro Men's Clothing.
 */
export function CatalogStudioClient() {
  const router = useRouter();
  const { showToast } = useToast();

  const [activeNav, setActiveNav] = React.useState<string>("catalog");
  const [catalogStep, setCatalogStep] = React.useState<1 | 2>(1);

  const [categories, setCategories] = React.useState<Category[]>([]);
  const [products, setProducts] = React.useState<Product[]>([]);
  const [reviews, setReviews] = React.useState<ReviewItem[]>([]);
  const [reels, setReels] = React.useState<ReelItem[]>([]);
  const [dataSource, setDataSource] = React.useState<string>("loading");

  const [isSeeding, setIsSeeding] = React.useState(false);
  const [isUploading, setIsUploading] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [showRetailStores, setShowRetailStores] = React.useState(false);
  const [isTogglingStores, setIsTogglingStores] = React.useState(false);

  // Category search & form state
  const [catQuery, setCatQuery] = React.useState("");
  const [selectedCategorySlug, setSelectedCategorySlug] =
    React.useState<string>("");
  const [editingCategoryId, setEditingCategoryId] = React.useState<
    string | null
  >(null);
  const [catName, setCatName] = React.useState("");
  const [catDesc, setCatDesc] = React.useState("");
  const [catImage, setCatImage] = React.useState("");

  // Inventory search & filter
  const [invQuery, setInvQuery] = React.useState("");
  const [invCategory, setInvCategory] = React.useState("all");

  // Product form state (Step 2)
  const [prodName, setProdName] = React.useState("");
  const [prodSubCategory, setProdSubCategory] = React.useState("Everyday Essentials");
  const [prodPrice, setProdPrice] = React.useState("1499");
  const [prodMrp, setProdMrp] = React.useState("1999");
  const [prodHsn, setProdHsn] = React.useState("6205");
  const [prodGst, setProdGst] = React.useState("12");
  const [prodFabric, setProdFabric] = React.useState<string>(
    adminConfig.menswearPresets.fabrics[0]
  );
  const [prodFit, setProdFit] = React.useState<string>(
    adminConfig.menswearPresets.fits[0]
  );
  const [prodColor, setProdColor] = React.useState<string>(
    COLOR_PRESETS[0].name
  );
  const [prodStockPerSize, setProdStockPerSize] = React.useState("15");
  const [prodDesc, setProdDesc] = React.useState("");
  const [prodImages, setProdImages] = React.useState<string[]>([]);
  const [prodIsNew, setProdIsNew] = React.useState(true);
  const [prodIsBestseller, setProdIsBestseller] = React.useState(false);

  // Review form state
  const [revProductId, setRevProductId] = React.useState("prod-001");
  const [revAuthor, setRevAuthor] = React.useState("");
  const [revCity, setRevCity] = React.useState("Mumbai");
  const [revRating, setRevRating] = React.useState("5");
  const [revTitle, setRevTitle] = React.useState("");
  const [revComment, setRevComment] = React.useState("");
  const [revPhoto, setRevPhoto] = React.useState("");
  const [revVideo, setRevVideo] = React.useState("");

  // Reel form state
  const [reelTitle, setReelTitle] = React.useState("");
  const [reelPriceLabel, setReelPriceLabel] = React.useState("");
  const [reelVideoUrl, setReelVideoUrl] = React.useState("");
  const [reelInstagramUrl, setReelInstagramUrl] = React.useState("");

  const loadAll = React.useCallback(async () => {
    try {
      const [catRes, prodRes, revRes, reelRes, settingsRes] = await Promise.all([
        fetch("/api/admin/categories"),
        fetch("/api/admin/products"),
        fetch("/api/reviews"),
        fetch("/api/admin/reels"),
        fetch("/api/admin/settings"),
      ]);
      const catJson = (await catRes.json()) as {
        items: Category[];
        source?: string;
      };
      const prodJson = (await prodRes.json()) as {
        items: Product[];
        source?: string;
      };
      const revJson = (await revRes.json()) as { items: ReviewItem[] };
      const reelJson = (await reelRes.json()) as { items: ReelItem[] };
      const settingsJson = (await settingsRes.json()) as {
        showRetailStores?: boolean;
      };

      setCategories(catJson.items ?? []);
      setProducts(prodJson.items ?? []);
      setReviews(revJson.items ?? []);
      setReels(reelJson.items ?? []);
      setShowRetailStores(Boolean(settingsJson.showRetailStores));
      setDataSource(prodJson.source ?? "supabase");
      if (prodJson.items?.[0]?.id) {
        setRevProductId(prodJson.items[0].id);
      }
    } catch {
      setDataSource("error");
    }
  }, []);

  const handleToggleRetailStores = async () => {
    const next = !showRetailStores;
    setIsTogglingStores(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ showRetailStores: next }),
      });
      if (!res.ok) {
        throw new Error("Failed to update setting");
      }
      setShowRetailStores(next);
      showToast(
        next
          ? "Retail Stores button enabled on Reels page"
          : "Retail Stores button hidden",
        "success"
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed", "error");
    } finally {
      setIsTogglingStores(false);
    }
  };

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAll();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadAll]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    showToast("Logged out of Admin", "default");
    router.push("/admin/login");
    router.refresh();
  };

  const handleSeed = async () => {
    setIsSeeding(true);
    try {
      const res = await fetch("/api/admin/seed", { method: "POST" });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Seed failed");
      }
      showToast(adminConfig.seed.successToast, "success");
      await loadAll();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not seed Supabase",
        "error"
      );
    } finally {
      setIsSeeding(false);
    }
  };

  const handleFileUpload = async (
    files: FileList | null,
    folder: "products" | "categories" | "reviews" | "reels",
    onUrls: (urls: string[]) => void
  ) => {
    if (!files || files.length === 0) {
      return;
    }
    setIsUploading(true);
    try {
      const uploaded = await Promise.all(
        Array.from(files).map((file) => uploadImageFile(file, folder))
      );
      onUrls(uploaded);
      showToast(`Uploaded ${uploaded.length} image(s) to Supabase`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed", "error");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const slug = toSlug(catName);
    const payload: Category = {
      id: editingCategoryId ?? `cat-${Date.now()}`,
      slug,
      name: catName.trim(),
      description: catDesc.trim(),
      image:
        catImage.trim() ||
        "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/shirts.jpg",
      productCount: 0,
    };

    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to save category");
      }
      showToast(`Category "${payload.name}" saved`, "success");
      setEditingCategoryId(null);
      setCatName("");
      setCatDesc("");
      setCatImage("");
      setSelectedCategorySlug(payload.slug);
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      const res = await fetch(
        `/api/admin/categories?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Delete failed");
      }
      showToast("Category removed", "default");
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  const handleAddGymCategoryPreset = async () => {
    setCatName("Gym & Activewear");
    setCatDesc(
      "Sweat-wicking dry-fit tees, compression layers, and training shorts for men."
    );
    setCatImage(
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/gym.jpg"
    );
  };

  const handleCreateProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const catSlug = selectedCategorySlug || categories[0]?.slug || "shirts";
    const slug = toSlug(prodName);
    const price = Number(prodPrice);
    const mrp = Math.max(price, Number(prodMrp));
    const discountPercent =
      mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
    const stockNum = Math.max(0, Number(prodStockPerSize) || 10);
    const sizeList = BOTTOM_SLUGS.has(catSlug) ? BOTTOM_SIZES : TOP_SIZES;
    const chosenColor =
      COLOR_PRESETS.find((c) => c.name === prodColor) ?? COLOR_PRESETS[0];

    const payload: Product = {
      id: `prod-${Date.now()}`,
      slug,
      name: prodName.trim(),
      description: prodDesc.trim(),
      price,
      mrp,
      discountPercent,
      images:
        prodImages.length > 0
          ? prodImages
          : [
              "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/shirts.jpg",
            ],
      category: catSlug,
      subCategory: prodSubCategory.trim() || "Men's Apparel",
      sizes: sizeList.map((size) => ({ size, stock: stockNum })),
      colors: [{ name: chosenColor.name, hex: chosenColor.hex }],
      fabric: prodFabric.trim(),
      fit: prodFit.trim(),
      rating: 4.8,
      tags: [catSlug, `hsn-${prodHsn}`, `gst-${prodGst}`],
      isNew: prodIsNew,
      isBestseller: prodIsBestseller,
    };

    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to save product");
      }
      showToast(`Product "${payload.name}" published`, "success");
      setProdName("");
      setProdDesc("");
      setProdImages([]);
      await loadAll();
      setActiveNav("inventory");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const res = await fetch(
        `/api/admin/products?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        throw new Error("Delete failed");
      }
      showToast("Product removed from catalog", "default");
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  const handleCreateReview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: revProductId,
          authorName: revAuthor.trim(),
          city: revCity.trim(),
          rating: Number(revRating),
          title: revTitle.trim(),
          comment: revComment.trim(),
          photoUrl: revPhoto.trim() || undefined,
          videoUrl: revVideo.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to publish review");
      }
      showToast("Review published", "success");
      setRevAuthor("");
      setRevTitle("");
      setRevComment("");
      setRevPhoto("");
      setRevVideo("");
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Publish failed", "error");
    }
  };

  const handleCreateReel = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!reelVideoUrl.trim()) {
      showToast("Please upload a video file or paste a video URL.", "error");
      return;
    }
    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/reels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: reelTitle.trim(),
          priceLabel: reelPriceLabel.trim() || undefined,
          videoUrl: reelVideoUrl.trim(),
          instagramUrl: reelInstagramUrl.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to publish reel");
      }
      showToast("Reel published to homepage", "success");
      setReelTitle("");
      setReelPriceLabel("");
      setReelVideoUrl("");
      setReelInstagramUrl("");
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Publish failed", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteReel = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/reels?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error("Delete failed");
      }
      showToast("Reel deleted", "default");
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  const filteredCategories = React.useMemo(() => {
    const q = catQuery.trim().toLowerCase();
    if (!q) {
      return categories;
    }
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    );
  }, [categories, catQuery]);

  const filteredInventory = React.useMemo(() => {
    const q = invQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = invCategory === "all" || p.category === invCategory;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [products, invQuery, invCategory]);

  const selectedCategoryObj = categories.find(
    (c) => c.slug === selectedCategorySlug
  );

  return (
    <div className="min-h-screen bg-gray-50 text-black flex flex-col lg:flex-row">
      {/* Left Sidebar Rail (Mobile top horizontal bar + Desktop vertical sidebar) */}
      <aside className="border-b border-gray-200 bg-white lg:w-56 lg:shrink-0 lg:border-b-0 lg:border-r flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3.5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
                {adminConfig.eyebrow}
              </p>
              <p className="text-sm font-bold text-black">Seller Studio</p>
            </div>
            <Badge variant={dataSource === "supabase" ? "new" : "promo"}>
              {dataSource.toUpperCase()}
            </Badge>
          </div>

          <nav
            aria-label="Admin navigation"
            className="flex overflow-x-auto p-2 gap-1 lg:flex-col"
          >
            {adminConfig.navItems.map((item) => {
              const Icon = navIcons[item.id] ?? Package;
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 rounded-[2px] px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer lg:w-full",
                    active
                      ? "bg-peach text-accent"
                      : "text-gray-700 hover:bg-gray-100 hover:text-black"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block border-t border-gray-200 p-3">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-price-red"
            onClick={() => void handleLogout()}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8">
        <div className="mx-auto max-w-5xl flex flex-col gap-6">
          {/* Mobile Logout Bar */}
          <div className="flex items-center justify-between lg:hidden">
            <h1 className="text-lg font-bold uppercase tracking-tight">
              {adminConfig.title}
            </h1>
            <Button
              variant="ghost"
              size="sm"
              className="text-price-red"
              onClick={() => void handleLogout()}
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </Button>
          </div>

          {/* 1. OVERVIEW / SEED */}
          {activeNav === "overview" && (
            <div className="flex flex-col gap-5 rounded-[2px] border border-gray-200 bg-white p-6">
              <div className="flex items-start gap-3">
                <Database className="mt-1 h-5 w-5 text-accent shrink-0" />
                <div>
                  <h2 className="text-base font-bold text-black">
                    {adminConfig.seed.heading}
                  </h2>
                  <p className="mt-1 text-sm text-gray-600">
                    {adminConfig.seed.description}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-[2px] border border-gray-200 bg-gray-50 p-4">
                  <p className="text-2xl font-bold">{categories.length}</p>
                  <p className="text-xs text-gray-600">Categories</p>
                </div>
                <div className="rounded-[2px] border border-gray-200 bg-gray-50 p-4">
                  <p className="text-2xl font-bold">{products.length}</p>
                  <p className="text-xs text-gray-600">Products</p>
                </div>
                <div className="rounded-[2px] border border-gray-200 bg-gray-50 p-4">
                  <p className="text-2xl font-bold">{reviews.length}</p>
                  <p className="text-xs text-gray-600">Reviews</p>
                </div>
              </div>

              <Button
                variant="primary"
                isLoading={isSeeding}
                loadingText={adminConfig.seed.seedingLabel}
                onClick={() => void handleSeed()}
              >
                {adminConfig.seed.buttonLabel}
              </Button>

              <div className="mt-2 flex flex-col gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-bold text-black">
                    Retail Stores Button (Reels Page)
                  </h3>
                  <p className="text-xs text-gray-600">
                    Show or hide the Retail Stores button at the top of the Reels page.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={showRetailStores}
                  disabled={isTogglingStores}
                  onClick={() => void handleToggleRetailStores()}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-2 rounded-[2px] border px-4 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50",
                    showRetailStores
                      ? "border-accent bg-peach text-accent"
                      : "border-gray-300 bg-gray-100 text-gray-700"
                  )}
                >
                  <span>{showRetailStores ? "ON — Visible" : "OFF — Hidden"}</span>
                </button>
              </div>
            </div>
          )}

          {/* 2. CATALOG UPLOADS (2-STEP GUIDED FLOW) */}
          {activeNav === "catalog" && (
            <div className="flex flex-col gap-5">
              {/* Stepper Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-[2px] border border-gray-200 bg-white p-4">
                <div className="flex items-center gap-4">
                  <span
                    className={cn(
                      "inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider",
                      catalogStep === 1 ? "text-accent" : "text-black"
                    )}
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black text-white text-[11px]">
                      {catalogStep > 1 ? <Check className="h-3.5 w-3.5" /> : "1"}
                    </span>
                    <span>Select Category</span>
                  </span>
                  <span className="h-[1px] w-8 bg-gray-300" />
                  <span
                    className={cn(
                      "inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider",
                      catalogStep === 2 ? "text-accent" : "text-gray-500"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-6 w-6 items-center justify-center rounded-full text-[11px]",
                        catalogStep === 2
                          ? "bg-black text-white"
                          : "bg-gray-200 text-gray-700"
                      )}
                    >
                      2
                    </span>
                    <span>Add Product Details</span>
                  </span>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setActiveNav("categories")}
                >
                  <FolderPlus className="h-3.5 w-3.5" />
                  <span>Add / Edit Categories</span>
                </Button>
              </div>

              {/* STEP 1: CATEGORY PICKER */}
              {catalogStep === 1 && (
                <div className="flex flex-col gap-5 rounded-[2px] border border-gray-200 bg-white p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-base font-bold text-black">
                        Select Men&apos;s Clothing Category
                      </h2>
                      <p className="text-xs text-gray-600">
                        Choose a category below before uploading product images
                        and details.
                      </p>
                    </div>
                    <div className="w-full sm:w-64">
                      <SearchBar
                        value={catQuery}
                        onChange={setCatQuery}
                        placeholder="Search categories..."
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {filteredCategories.map((cat) => {
                      const selected = selectedCategorySlug === cat.slug;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setSelectedCategorySlug(cat.slug)}
                          className={cn(
                            "flex flex-col gap-2 rounded-[2px] border p-2.5 text-left transition-colors cursor-pointer",
                            selected
                              ? "border-accent bg-peach/30"
                              : "border-gray-200 bg-white hover:border-black"
                          )}
                        >
                          <div className="relative aspect-[4/5] w-full overflow-hidden bg-gray-100">
                            <Image
                              src={cat.image}
                              alt={cat.name}
                              fill
                              sizes="180px"
                              className="object-cover"
                            />
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="truncate text-xs font-bold uppercase text-black">
                              {cat.name}
                            </span>
                            {selected && (
                              <Check className="h-4 w-4 shrink-0 text-accent" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-200 pt-4">
                    <span className="text-xs text-gray-600">
                      {selectedCategoryObj
                        ? `Selected: ${selectedCategoryObj.name}`
                        : "Select a category to continue"}
                    </span>
                    <Button
                      variant="primary"
                      disabled={!selectedCategorySlug}
                      onClick={() => setCatalogStep(2)}
                    >
                      <Plus className="h-4 w-4" />
                      <span>
                        Upload Product
                        {selectedCategoryObj
                          ? ` in ${selectedCategoryObj.name}`
                          : ""}
                      </span>
                    </Button>
                  </div>
                </div>
              )}

              {/* STEP 2: ADD PRODUCT DETAILS */}
              {catalogStep === 2 && (
                <form
                  onSubmit={handleCreateProduct}
                  className="grid gap-6 lg:grid-cols-12"
                >
                  <div className="flex flex-col gap-5 rounded-[2px] border border-gray-200 bg-white p-5 lg:col-span-8">
                    <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCatalogStep(1)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-gray-700 hover:text-black cursor-pointer"
                        >
                          <ArrowLeft className="h-4 w-4" />
                          <span>Change Category</span>
                        </button>
                        <Badge variant="new">
                          {selectedCategoryObj?.name ?? selectedCategorySlug}
                        </Badge>
                      </div>
                    </div>

                    <h2 className="text-sm font-bold uppercase tracking-wider">
                      Product, Size &amp; Inventory
                    </h2>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        label="Product Name *"
                        required
                        value={prodName}
                        onChange={(e) => setProdName(e.target.value)}
                        placeholder="e.g. Solis Slim Chino"
                      />
                      <Input
                        label="Sub-Category"
                        value={prodSubCategory}
                        onChange={(e) => setProdSubCategory(e.target.value)}
                        placeholder="e.g. Everyday Chinos"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        label="Selling Price (₹) *"
                        type="number"
                        required
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                      />
                      <Input
                        label="MRP (₹) *"
                        type="number"
                        required
                        value={prodMrp}
                        onChange={(e) => setProdMrp(e.target.value)}
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <Select
                        label="HSN Code"
                        value={prodHsn}
                        onChange={(e) => setProdHsn(e.target.value)}
                        options={adminConfig.menswearPresets.hsnCodes}
                      />
                      <Select
                        label="GST %"
                        value={prodGst}
                        onChange={(e) => setProdGst(e.target.value)}
                        options={adminConfig.menswearPresets.gstRates}
                      />
                      <Input
                        label="Stock per Size"
                        type="number"
                        value={prodStockPerSize}
                        onChange={(e) => setProdStockPerSize(e.target.value)}
                      />
                    </div>

                    <h2 className="border-t border-gray-200 pt-4 text-sm font-bold uppercase tracking-wider">
                      Clothing Details &amp; Attributes
                    </h2>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <Select
                        label="Fabric"
                        value={prodFabric}
                        onChange={(e) => setProdFabric(e.target.value)}
                        options={adminConfig.menswearPresets.fabrics.map(
                          (f) => ({ value: f, label: f })
                        )}
                      />
                      <Select
                        label="Fit"
                        value={prodFit}
                        onChange={(e) => setProdFit(e.target.value)}
                        options={adminConfig.menswearPresets.fits.map((f) => ({
                          value: f,
                          label: f,
                        }))}
                      />
                      <Select
                        label="Primary Color"
                        value={prodColor}
                        onChange={(e) => setProdColor(e.target.value)}
                        options={COLOR_PRESETS.map((c) => ({
                          value: c.name,
                          label: c.name,
                        }))}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-xs">
                        <label className="font-semibold uppercase tracking-wider text-gray-900">
                          Description *
                        </label>
                        <span className="text-gray-500">
                          {prodDesc.length}/1400
                        </span>
                      </div>
                      <textarea
                        rows={4}
                        maxLength={1400}
                        required
                        value={prodDesc}
                        onChange={(e) => setProdDesc(e.target.value)}
                        placeholder="Describe fabric weight, weave, silhouette, and wash care..."
                        className="w-full rounded-[2px] border border-gray-300 bg-white p-3 text-sm text-black focus:border-black"
                      />
                    </div>

                    <div className="flex gap-5">
                      <Checkbox
                        label="New Arrival"
                        checked={prodIsNew}
                        onChange={(e) => setProdIsNew(e.target.checked)}
                      />
                      <Checkbox
                        label="Bestseller"
                        checked={prodIsBestseller}
                        onChange={(e) => setProdIsBestseller(e.target.checked)}
                      />
                    </div>

                    <div className="flex gap-3 border-t border-gray-200 pt-4">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setCatalogStep(1)}
                      >
                        Save &amp; Go Back
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
                        className="flex-1"
                        isLoading={isSaving}
                        disabled={isUploading}
                      >
                        Submit Catalog
                      </Button>
                    </div>
                  </div>

                  {/* Right Column: Image Guidelines & Multi-Upload */}
                  <div className="flex flex-col gap-4 lg:col-span-4">
                    <div className="rounded-[2px] border border-gray-200 bg-white p-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-black">
                        Image Guidelines
                      </h3>
                      <ul className="mt-2.5 flex flex-col gap-1.5 text-xs text-gray-600 list-disc pl-4">
                        {adminConfig.menswearPresets.imageGuidelines.map(
                          (g) => (
                            <li key={g}>{g}</li>
                          )
                        )}
                      </ul>
                    </div>

                    <div className="rounded-[2px] border border-gray-200 bg-white p-4 flex flex-col gap-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-black">
                        Uploaded Images ({prodImages.length})
                      </h3>

                      <label className="inline-flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[2px] border border-dashed border-gray-400 bg-gray-50 p-4 text-center text-xs font-semibold hover:border-black">
                        <Upload className="h-5 w-5 text-accent" />
                        <span>
                          {isUploading
                            ? "Uploading to Supabase..."
                            : "Add Product Images"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="sr-only"
                          onChange={(e) =>
                            void handleFileUpload(
                              e.target.files,
                              "products",
                              (urls) => setProdImages((prev) => [...prev, ...urls])
                            )
                          }
                        />
                      </label>

                      {prodImages.length > 0 && (
                        <div className="grid grid-cols-3 gap-2">
                          {prodImages.map((url, idx) => (
                            <div
                              key={url}
                              className="relative aspect-[3/4] overflow-hidden border border-gray-300"
                            >
                              <Image
                                src={url}
                                alt={`Product ${idx + 1}`}
                                fill
                                sizes="100px"
                                className="object-cover"
                              />
                              <button
                                type="button"
                                aria-label="Remove image"
                                onClick={() =>
                                  setProdImages((prev) =>
                                    prev.filter((u) => u !== url)
                                  )
                                }
                                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white cursor-pointer"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* 3. INVENTORY (ADD OR REMOVE PRODUCTS) */}
          {activeNav === "inventory" && (
            <div className="flex flex-col gap-4 rounded-[2px] border border-gray-200 bg-white p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-bold text-black">
                    Inventory ({filteredInventory.length} products)
                  </h2>
                  <p className="text-xs text-gray-600">
                    Add new products or remove existing items from your live
                    Supabase catalog.
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setActiveNav("catalog");
                    setCatalogStep(1);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Product</span>
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <SearchBar
                    value={invQuery}
                    onChange={setInvQuery}
                    placeholder="Search inventory by name or category..."
                  />
                </div>
                <Select
                  value={invCategory}
                  onChange={(e) => setInvCategory(e.target.value)}
                  options={[
                    { value: "all", label: "All Categories" },
                    ...categories.map((c) => ({ value: c.slug, label: c.name })),
                  ]}
                />
              </div>

              <div className="divide-y divide-gray-200 border-y border-gray-200">
                {filteredInventory.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-gray-100 border border-gray-200">
                        <Image
                          src={p.images[0]}
                          alt={p.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-black">
                          {p.name}
                        </p>
                        <p className="text-xs text-gray-600">
                          {p.category} · {formatINR(p.price)} ·{" "}
                          {p.sizes.reduce((s, x) => s + x.stock, 0)} units
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        href={`/product/${p.slug}`}
                        aria-label={`View ${p.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center border border-gray-200 hover:border-black"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="text-price-red border-price-red/40 hover:border-price-red"
                        onClick={() => void handleDeleteProduct(p.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. CATEGORIES (ADD / EDIT / IMAGE UPLOAD / DELETE) */}
          {activeNav === "categories" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleSaveCategory}
                className="flex flex-col gap-4 rounded-[2px] border border-gray-200 bg-white p-5 lg:col-span-5"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold uppercase tracking-wider">
                    {editingCategoryId ? "Edit Category" : "Add Men's Category"}
                  </h2>
                  <button
                    type="button"
                    onClick={handleAddGymCategoryPreset}
                    className="text-xs font-semibold text-accent underline underline-offset-4 cursor-pointer"
                  >
                    + Gym Clothes Preset
                  </button>
                </div>

                <Input
                  label="Category Name *"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Gym & Activewear, Pants, Jeans"
                />
                <Input
                  label="Description *"
                  required
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Short editorial description..."
                />

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-900">
                    Category Thumbnail (Usable across all sizes)
                  </label>
                  <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-dashed border-gray-400 bg-gray-50 px-3 text-xs font-semibold hover:border-black">
                    <Upload className="h-4 w-4 text-accent" />
                    <span>
                      {isUploading ? "Uploading..." : "Upload Thumbnail Image"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) =>
                        void handleFileUpload(
                          e.target.files,
                          "categories",
                          (urls) => setCatImage(urls[0] ?? "")
                        )
                      }
                    />
                  </label>
                  <Input
                    value={catImage}
                    onChange={(e) => setCatImage(e.target.value)}
                    placeholder="Or paste image URL"
                  />
                  {catImage && (
                    <div className="flex items-center gap-3 pt-1">
                      <div className="relative h-16 w-16 overflow-hidden border border-gray-200">
                        <Image
                          src={catImage}
                          alt="1:1 preview"
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="relative h-20 w-16 overflow-hidden border border-gray-200">
                        <Image
                          src={catImage}
                          alt="4:5 preview"
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <span className="text-[11px] text-gray-600">
                        1:1 &amp; 4:5 responsive preview
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  {editingCategoryId && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        setEditingCategoryId(null);
                        setCatName("");
                        setCatDesc("");
                        setCatImage("");
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                  <Button
                    type="submit"
                    variant="primary"
                    className="flex-1"
                    isLoading={isSaving}
                    disabled={isUploading}
                  >
                    <Plus className="h-4 w-4" />
                    <span>
                      {editingCategoryId ? "Update Category" : "Save Category"}
                    </span>
                  </Button>
                </div>
              </form>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-7">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex flex-col justify-between gap-2 rounded-[2px] border border-gray-200 bg-white p-2.5"
                  >
                    <div>
                      <div className="relative aspect-[4/5] w-full overflow-hidden bg-gray-100">
                        <Image
                          src={cat.image}
                          alt={cat.name}
                          fill
                          sizes="180px"
                          className="object-cover"
                        />
                      </div>
                      <p className="mt-2 text-xs font-bold uppercase">
                        {cat.name}
                      </p>
                      <p className="text-[11px] text-gray-600 line-clamp-2">
                        {cat.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-gray-100 pt-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCategoryId(cat.id);
                          setCatName(cat.name);
                          setCatDesc(cat.description);
                          setCatImage(cat.image);
                        }}
                        className="font-semibold text-black hover:text-accent cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteCategory(cat.id)}
                        className="font-semibold text-price-red hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. SHOP THE LOOK REELS (ADMIN ONLY) */}
          {activeNav === "reels" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleCreateReel}
                className="flex flex-col gap-4 rounded-[2px] border border-gray-200 bg-white p-5 lg:col-span-5"
              >
                <h2 className="text-sm font-bold uppercase tracking-wider">
                  Upload Shop the Look Reel
                </h2>
                <Input
                  label="Reel Title / Product Name *"
                  required
                  value={reelTitle}
                  onChange={(e) => setReelTitle(e.target.value)}
                  placeholder="e.g. Raw Indigo Wide Jeans"
                />
                <Input
                  label="Price Label (Optional)"
                  value={reelPriceLabel}
                  onChange={(e) => setReelPriceLabel(e.target.value)}
                  placeholder="e.g. ₹1,699"
                />
                <Input
                  label="Creator Instagram URL (Optional)"
                  value={reelInstagramUrl}
                  onChange={(e) => setReelInstagramUrl(e.target.value)}
                  placeholder="https://instagram.com/username (leave blank for no link)"
                />

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-900">
                    Reel Video (9:16 MP4 / WebM) *
                  </label>
                  <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-dashed border-gray-400 bg-gray-50 px-3 text-xs font-semibold hover:border-black">
                    <Upload className="h-4 w-4 text-accent" />
                    <span>
                      {isUploading
                        ? "Uploading video..."
                        : reelVideoUrl
                          ? "Video uploaded ✓"
                          : "Upload Video File"}
                    </span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      className="sr-only"
                      onChange={(e) =>
                        void handleFileUpload(e.target.files, "reels", (urls) =>
                          setReelVideoUrl(urls[0] ?? "")
                        )
                      }
                    />
                  </label>
                  <Input
                    value={reelVideoUrl}
                    onChange={(e) => setReelVideoUrl(e.target.value)}
                    placeholder="Or paste direct MP4 URL"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isSaving}
                  disabled={isUploading}
                >
                  <Plus className="h-4 w-4" />
                  <span>Publish Reel</span>
                </Button>
              </form>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-7">
                {reels.length === 0 ? (
                  <p className="col-span-full py-6 text-sm text-gray-600">
                    No reels uploaded yet. Upload a vertical video to show it in
                    &quot;Shop the look&quot; on the homepage.
                  </p>
                ) : (
                  reels.map((reel) => (
                    <div
                      key={reel.id}
                      className="flex flex-col justify-between gap-2 rounded-[2px] border border-gray-200 bg-white p-2.5"
                    >
                      <div>
                        <div className="relative aspect-[9/16] w-full overflow-hidden bg-black">
                          <video
                            src={reel.videoUrl}
                            muted
                            loop
                            playsInline
                            preload="metadata"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <p className="mt-2 truncate text-xs font-bold text-black">
                          {reel.title}
                        </p>
                        {reel.priceLabel && (
                          <p className="text-[11px] text-gray-600">
                            {reel.priceLabel}
                          </p>
                        )}
                        <p className="truncate text-[10px] text-gray-500">
                          {reel.instagramUrl || "No Instagram link"}
                        </p>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full text-price-red border-price-red/40 hover:border-price-red"
                        onClick={() => void handleDeleteReel(reel.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 6. REVIEWS */}
          {activeNav === "reviews" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleCreateReview}
                className="flex flex-col gap-4 rounded-[2px] border border-gray-200 bg-white p-5 lg:col-span-5"
              >
                <h2 className="text-sm font-bold uppercase tracking-wider">
                  Add Product Review
                </h2>
                <Select
                  label="Product"
                  value={revProductId}
                  onChange={(e) => setRevProductId(e.target.value)}
                  options={products.slice(0, 60).map((p) => ({
                    value: p.id,
                    label: p.name,
                  }))}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Author Name"
                    required
                    value={revAuthor}
                    onChange={(e) => setRevAuthor(e.target.value)}
                    placeholder="Rohan K."
                  />
                  <Input
                    label="City"
                    value={revCity}
                    onChange={(e) => setRevCity(e.target.value)}
                  />
                </div>
                <Select
                  label="Rating"
                  value={revRating}
                  onChange={(e) => setRevRating(e.target.value)}
                  options={[
                    { value: "5", label: "5 Stars" },
                    { value: "4", label: "4 Stars" },
                    { value: "3", label: "3 Stars" },
                    { value: "2", label: "2 Stars" },
                    { value: "1", label: "1 Star" },
                  ]}
                />
                <Input
                  label="Headline"
                  required
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                  placeholder="Great fit and crisp fabric"
                />
                <textarea
                  rows={3}
                  required
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="Write review details..."
                  className="w-full rounded-[2px] border border-gray-300 bg-white p-3 text-sm text-black focus:border-black"
                />
                <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-dashed border-gray-400 bg-gray-50 px-3 text-xs font-semibold hover:border-black">
                  <Upload className="h-4 w-4 text-accent" />
                  <span>
                    {isUploading
                      ? "Uploading..."
                      : revPhoto
                        ? "Photo attached ✓"
                        : "Upload Review Photo (Optional)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) =>
                      void handleFileUpload(e.target.files, "reviews", (urls) =>
                        setRevPhoto(urls[0] ?? "")
                      )
                    }
                  />
                </label>
                <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-dashed border-gray-400 bg-gray-50 px-3 text-xs font-semibold hover:border-black">
                  <Upload className="h-4 w-4 text-accent" />
                  <span>
                    {isUploading
                      ? "Uploading..."
                      : revVideo
                        ? "Video attached ✓"
                        : "Upload Review Video (Shows on Homepage)"}
                  </span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    className="sr-only"
                    onChange={(e) =>
                      void handleFileUpload(e.target.files, "reviews", (urls) =>
                        setRevVideo(urls[0] ?? "")
                      )
                    }
                  />
                </label>
                <Button type="submit" variant="primary" disabled={isUploading}>
                  Publish Review
                </Button>
              </form>

              <div className="divide-y divide-gray-200 rounded-[2px] border border-gray-200 bg-white p-4 lg:col-span-7">
                {reviews.length === 0 ? (
                  <p className="py-6 text-sm text-gray-600">
                    No reviews in Supabase yet. Publish one using the form.
                  </p>
                ) : (
                  reviews.map((r) => (
                    <div key={r.id} className="py-3 flex flex-col gap-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-black">
                          {r.title} ({r.rating}★)
                        </span>
                        <span className="text-gray-600">{r.productId}</span>
                      </div>
                      <p className="text-xs text-gray-700">{r.comment}</p>
                      <p className="text-[11px] text-gray-500">
                        {r.authorName} · {r.city}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
