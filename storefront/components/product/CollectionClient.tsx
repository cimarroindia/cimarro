"use client";

import * as React from "react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown, PackageSearch, SlidersHorizontal, X } from "lucide-react";
import { collectionConfig } from "@/config/collections";
import { getProducts } from "@/lib/api/products";
import { formatINR } from "@/lib/format";
import { triggerHaptic } from "@/lib/haptics";
import { useLiquidGlass } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/ui";
import type {
  Product,
  ProductFilterFacets,
  ProductSort,
  SizeCode,
} from "@/types";
import { Select } from "@/components/ui/select";
import { SkeletonCard } from "@/components/ui/skeleton";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { EmptyState } from "@/components/shared/EmptyState";
import { FilterBottomSheet } from "./FilterBottomSheet";
import {
  countActiveFilters,
  createEmptyFilters,
  type ActiveFiltersState,
} from "./FilterControls";
import { FilterSidebar } from "./FilterSidebar";
import { ProductCard } from "./ProductCard";
import { QuickAddSheet } from "./QuickAddSheet";
import { SortBottomSheet } from "./SortBottomSheet";

export interface CollectionClientProps {
  slug: string;
  title: string;
  description?: string;
  bannerImage?: string;
  facets: ProductFilterFacets;
  initialProducts: Product[];
  initialTotal: number;
  initialTotalPages: number;
}

const PAGE_LIMIT = 12;

function parseFiltersFromSearchParams(
  params: URLSearchParams,
  facets: ProductFilterFacets
): { filters: ActiveFiltersState; sort: ProductSort; page: number } {
  const sizesParam = params.get("sizes");
  const colorsParam = params.get("colors");
  const fitsParam = params.get("fit");
  const fabricsParam = params.get("fabric");
  const minPriceParam = params.get("minPrice");
  const maxPriceParam = params.get("maxPrice");
  const discountParam = params.get("discount");
  const inStockParam = params.get("inStock");
  const sortParam = params.get("sort") as ProductSort | null;
  const pageParam = params.get("page");

  const minPrice = minPriceParam
    ? Math.max(facets.minPrice, Number(minPriceParam))
    : facets.minPrice;
  const maxPrice = maxPriceParam
    ? Math.min(facets.maxPrice, Number(maxPriceParam))
    : facets.maxPrice;

  const validSort = collectionConfig.sortOptions.some(
    (o) => o.value === sortParam
  )
    ? (sortParam as ProductSort)
    : "featured";

  return {
    filters: {
      sizes: sizesParam ? (sizesParam.split(",") as SizeCode[]) : [],
      colors: colorsParam ? colorsParam.split(",") : [],
      priceRange: [minPrice, Math.max(minPrice, maxPrice)],
      minDiscount: discountParam ? Number(discountParam) : 0,
      fits: fitsParam ? fitsParam.split(",") : [],
      fabrics: fabricsParam ? fabricsParam.split(",") : [],
      inStockOnly: inStockParam === "1",
    },
    sort: validSort,
    page: pageParam ? Math.max(1, Number(pageParam)) : 1,
  };
}

function buildSearchParams(
  filters: ActiveFiltersState,
  sort: ProductSort,
  page: number,
  facets: ProductFilterFacets
): string {
  const sp = new URLSearchParams();
  if (sort !== "featured") {
    sp.set("sort", sort);
  }
  if (filters.sizes.length > 0) {
    sp.set("sizes", filters.sizes.join(","));
  }
  if (filters.colors.length > 0) {
    sp.set("colors", filters.colors.join(","));
  }
  if (filters.priceRange[0] > facets.minPrice) {
    sp.set("minPrice", String(filters.priceRange[0]));
  }
  if (filters.priceRange[1] < facets.maxPrice) {
    sp.set("maxPrice", String(filters.priceRange[1]));
  }
  if (filters.minDiscount > 0) {
    sp.set("discount", String(filters.minDiscount));
  }
  if (filters.fits.length > 0) {
    sp.set("fit", filters.fits.join(","));
  }
  if (filters.fabrics.length > 0) {
    sp.set("fabric", filters.fabrics.join(","));
  }
  if (filters.inStockOnly) {
    sp.set("inStock", "1");
  }
  if (page > 1) {
    sp.set("page", String(page));
  }
  return sp.toString();
}

/**
 * Full collection browsing view with URL-synced sort/filter state, infinite scroll, and desktop sidebar.
 */
export function CollectionClient({
  slug,
  title,
  description,
  bannerImage,
  facets,
  initialProducts,
  initialTotal,
  initialTotalPages,
}: CollectionClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const parsedInitial = React.useMemo(
    () => parseFiltersFromSearchParams(searchParams, facets),
    [searchParams, facets]
  );

  const [filters, setFilters] = React.useState<ActiveFiltersState>(
    parsedInitial.filters
  );
  const [sort, setSort] = React.useState<ProductSort>(parsedInitial.sort);
  const [page, setPage] = React.useState<number>(parsedInitial.page);

  const [products, setProducts] = React.useState<Product[]>(initialProducts);
  const [total, setTotal] = React.useState<number>(initialTotal);
  const [totalPages, setTotalPages] = React.useState<number>(initialTotalPages);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);
  const [hasError, setHasError] = React.useState(false);

  const [sortOpen, setSortOpen] = React.useState(false);
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [quickAddProduct, setQuickAddProduct] = React.useState<Product | null>(
    null
  );

  const sentinelRef = React.useRef<HTMLDivElement>(null);
  const isFirstMount = React.useRef(true);
  const isHeaderHidden = useUiStore((s) => s.isHeaderHidden);

  const activeFilterCount = countActiveFilters(filters, facets);

  // Sync URL query params when filters, sort, or page change
  const syncUrl = React.useCallback(
    (nextFilters: ActiveFiltersState, nextSort: ProductSort, nextPage: number) => {
      const qs = buildSearchParams(nextFilters, nextSort, nextPage, facets);
      const nextUrl = qs ? `${pathname}?${qs}` : pathname;
      router.replace(nextUrl, { scroll: false });
    },
    [facets, pathname, router]
  );

  // Save & restore scroll position on back navigation
  React.useEffect(() => {
    const key = `cimarro-scroll:${pathname}?${searchParams.toString()}`;
    const saved = window.sessionStorage.getItem(key);
    if (saved) {
      window.scrollTo(0, Number(saved));
    }

    const onScroll = () => {
      window.sessionStorage.setItem(key, String(window.scrollY));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname, searchParams]);

  // Fetch products when filters or sort change (skip initial SSR match if no query params)
  const fetchPageOne = React.useCallback(
    async (nextFilters: ActiveFiltersState, nextSort: ProductSort) => {
      setIsLoading(true);
      setHasError(false);
      try {
        const res = await getProducts({
          category: slug,
          sizes: nextFilters.sizes,
          colors: nextFilters.colors,
          priceRange: nextFilters.priceRange,
          minDiscount: nextFilters.minDiscount || undefined,
          fits: nextFilters.fits,
          fabrics: nextFilters.fabrics,
          inStockOnly: nextFilters.inStockOnly,
          sort: nextSort,
          page: 1,
          limit: PAGE_LIMIT,
        });
        setProducts(res.items);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        setPage(1);
      } catch {
        setHasError(true);
      } finally {
        setIsLoading(false);
      }
    },
    [slug]
  );

  React.useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      const hasParams = searchParams.toString().length > 0;
      if (!hasParams) {
        return;
      }
    }
    void fetchPageOne(parsedInitial.filters, parsedInitial.sort);
  }, [fetchPageOne, parsedInitial.filters, parsedInitial.sort, searchParams]);

  const stickyToolbarRef = React.useRef<HTMLDivElement>(null);

  useLiquidGlass(stickyToolbarRef, { scale: -60, chroma: 4 });

  // Infinite scroll IntersectionObserver
  const loadMore = React.useCallback(async () => {
    if (isLoading || isLoadingMore || page >= totalPages) {
      return;
    }
    const nextPage = page + 1;
    setIsLoadingMore(true);
    try {
      const res = await getProducts({
        category: slug,
        sizes: filters.sizes,
        colors: filters.colors,
        priceRange: filters.priceRange,
        minDiscount: filters.minDiscount || undefined,
        fits: filters.fits,
        fabrics: filters.fabrics,
        inStockOnly: filters.inStockOnly,
        sort,
        page: nextPage,
        limit: PAGE_LIMIT,
      });
      setProducts((prev) => {
        const existingIds = new Set(prev.map((p) => p.id));
        const uniqueNew = res.items.filter((p) => !existingIds.has(p.id));
        return [...prev, ...uniqueNew];
      });
      setPage(nextPage);
      setTotalPages(res.totalPages);
      syncUrl(filters, sort, nextPage);
    } catch {
      // keep existing items
    } finally {
      setIsLoadingMore(false);
    }
  }, [
    filters,
    isLoading,
    isLoadingMore,
    page,
    slug,
    sort,
    syncUrl,
    totalPages,
  ]);

  React.useEffect(() => {
    const node = sentinelRef.current;
    if (!node) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMore();
        }
      },
      { rootMargin: "240px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore]);

  const handleApplyFilters = (next: ActiveFiltersState) => {
    setFilters(next);
    syncUrl(next, sort, 1);
  };

  const handleSortChange = (nextSort: ProductSort) => {
    setSort(nextSort);
    syncUrl(filters, nextSort, 1);
  };

  const handleClearAll = () => {
    const empty = createEmptyFilters(facets);
    setFilters(empty);
    syncUrl(empty, sort, 1);
  };

  // Build removable applied filter chips
  const appliedChips: Array<{ key: string; label: string; onRemove: () => void }> = [];
  for (const s of filters.sizes) {
    appliedChips.push({
      key: `size-${s}`,
      label: `Size: ${s}`,
      onRemove: () =>
        handleApplyFilters({
          ...filters,
          sizes: filters.sizes.filter((x) => x !== s),
        }),
    });
  }
  for (const c of filters.colors) {
    appliedChips.push({
      key: `color-${c}`,
      label: c,
      onRemove: () =>
        handleApplyFilters({
          ...filters,
          colors: filters.colors.filter((x) => x !== c),
        }),
    });
  }
  if (
    filters.priceRange[0] > facets.minPrice ||
    filters.priceRange[1] < facets.maxPrice
  ) {
    appliedChips.push({
      key: "price",
      label: `${formatINR(filters.priceRange[0])} – ${formatINR(filters.priceRange[1])}`,
      onRemove: () =>
        handleApplyFilters({
          ...filters,
          priceRange: [facets.minPrice, facets.maxPrice],
        }),
    });
  }
  if (filters.minDiscount > 0) {
    appliedChips.push({
      key: "discount",
      label: `${filters.minDiscount}%+ off`,
      onRemove: () => handleApplyFilters({ ...filters, minDiscount: 0 }),
    });
  }
  for (const f of filters.fits) {
    appliedChips.push({
      key: `fit-${f}`,
      label: f,
      onRemove: () =>
        handleApplyFilters({
          ...filters,
          fits: filters.fits.filter((x) => x !== f),
        }),
    });
  }
  for (const fb of filters.fabrics) {
    appliedChips.push({
      key: `fabric-${fb}`,
      label: fb,
      onRemove: () =>
        handleApplyFilters({
          ...filters,
          fabrics: filters.fabrics.filter((x) => x !== fb),
        }),
    });
  }
  if (filters.inStockOnly) {
    appliedChips.push({
      key: "stock",
      label: collectionConfig.inStockLabel,
      onRemove: () => handleApplyFilters({ ...filters, inStockOnly: false }),
    });
  }

  return (
    <main className="min-h-screen bg-white text-black pb-12">
      {/* Optional Banner */}
      {bannerImage && (
        <div className="relative h-44 w-full overflow-hidden bg-gray-900 md:h-64">
          <Image
            src={bannerImage}
            alt={title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/45" aria-hidden="true" />
        </div>
      )}

      {/* Header Area */}
      <div className="container py-6">
        <Breadcrumb
          items={[
            { label: collectionConfig.breadcrumbHome, href: "/" },
            { label: title, href: pathname },
          ]}
        />
        <div className="mt-3 flex items-baseline justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold uppercase tracking-tight md:text-3xl">
              {title}
            </h1>
            {description && (
              <p className="mt-1 max-w-xl text-sm text-gray-600">
                {description}
              </p>
            )}
          </div>
          <span className="shrink-0 text-xs font-semibold text-gray-600">
            {total} items
          </span>
        </div>
      </div>

      {/* Sticky Mobile Toolbar */}
      <div
        ref={stickyToolbarRef}
        className={cn(
          "liquid-glass sticky z-30 border-y border-gray-200/70 transition-[top] duration-200 lg:hidden",
          isHeaderHidden ? "top-0" : "top-16"
        )}
      >
        <div className="container grid grid-cols-2 divide-x divide-gray-200/70 px-0">
          <button
            type="button"
            onClick={() => {
              triggerHaptic("light");
              setSortOpen(true);
            }}
            className="flex min-h-12 items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-black cursor-pointer"
          >
            <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
            <span>{collectionConfig.sortLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic("light");
              setFilterOpen(true);
            }}
            className="flex min-h-12 items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-black cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>{collectionConfig.filterLabel}</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-black">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Applied Filter Chips */}
      {appliedChips.length > 0 && (
        <div className="border-b border-gray-200 bg-gray-50 py-2.5">
          <div className="container flex flex-wrap items-center gap-2">
            {appliedChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onRemove}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-[2px] border border-gray-300 bg-white px-2.5 text-xs font-medium text-black hover:border-black cursor-pointer"
              >
                <span>{chip.label}</span>
                <X className="h-3.5 w-3.5 text-gray-600" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={handleClearAll}
              className="ml-1 text-xs font-semibold text-accent hover:underline underline-offset-4 cursor-pointer"
            >
              {collectionConfig.clearAllLabel}
            </button>
          </div>
        </div>
      )}

      {/* Main Content: Desktop Sidebar + Product Grid */}
      <div className="container pt-6 flex gap-8">
        <FilterSidebar
          facets={facets}
          filters={filters}
          onChange={handleApplyFilters}
        />

        <div className="flex-1 min-w-0">
          {/* Desktop Sort Bar */}
          <div className="mb-5 hidden lg:flex lg:items-center lg:justify-between">
            <span className="text-xs font-medium text-gray-600">
              Showing {products.length} of {total} items
            </span>
            <div className="w-56">
              <Select
                aria-label={collectionConfig.sortLabel}
                options={collectionConfig.sortOptions}
                value={sort}
                onChange={(e) => handleSortChange(e.target.value as ProductSort)}
              />
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 md:gap-5">
              {Array.from({ length: 8 }).map((_, idx) => (
                <SkeletonCard key={idx} />
              ))}
            </div>
          ) : hasError ? (
            <EmptyState
              icon={<PackageSearch className="h-5 w-5" />}
              title={collectionConfig.errorTitle}
              description={collectionConfig.errorDescription}
              actionLabel={collectionConfig.retryLabel}
              onAction={() => void fetchPageOne(filters, sort)}
            />
          ) : products.length === 0 ? (
            <EmptyState
              icon={<PackageSearch className="h-5 w-5" />}
              title={collectionConfig.emptyTitle}
              description={collectionConfig.emptyDescription}
              actionLabel={collectionConfig.clearFiltersLabel}
              onAction={handleClearAll}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 md:gap-5">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onQuickAdd={setQuickAddProduct}
                  />
                ))}
              </div>

              {isLoadingMore && (
                <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 md:gap-5">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <SkeletonCard key={idx} />
                  ))}
                </div>
              )}

              <div ref={sentinelRef} className="h-4" aria-hidden="true" />

              {page >= totalPages && products.length > 0 && (
                <p className="mt-8 border-t border-gray-200 pt-6 text-center text-xs font-medium uppercase tracking-wider text-gray-600">
                  {collectionConfig.endOfResults}
                </p>
              )}
            </>
          )}
        </div>
      </div>

      <SortBottomSheet
        open={sortOpen}
        value={sort}
        onChange={handleSortChange}
        onClose={() => setSortOpen(false)}
      />

      <FilterBottomSheet
        open={filterOpen}
        category={slug}
        facets={facets}
        appliedFilters={filters}
        onApply={handleApplyFilters}
        onClose={() => setFilterOpen(false)}
      />

      <QuickAddSheet
        product={quickAddProduct}
        onClose={() => setQuickAddProduct(null)}
      />
    </main>
  );
}
