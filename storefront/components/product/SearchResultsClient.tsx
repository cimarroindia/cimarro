"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SearchX, TrendingUp } from "lucide-react";
import { searchConfig } from "@/config/search";
import { getProducts } from "@/lib/api/products";
import type { Product } from "@/types";
import { SkeletonCard } from "@/components/ui/skeleton";
import { ProductCard } from "@/components/product/ProductCard";
import { QuickAddSheet } from "@/components/product/QuickAddSheet";
import { EmptyState } from "@/components/shared/EmptyState";
import { SearchBar } from "@/components/shared/SearchBar";
import { SectionHeader } from "@/components/shared/SectionHeader";

/**
 * Search results page client with live SearchBar, result count, ProductGrid, and empty-state suggestions.
 */
export function SearchResultsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const [inputQuery, setInputQuery] = React.useState(initialQuery);
  const [products, setProducts] = React.useState<Product[]>([]);
  const [total, setTotal] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(true);
  const [hasError, setHasError] = React.useState(false);
  const [quickAddProduct, setQuickAddProduct] = React.useState<Product | null>(
    null
  );

  const fetchResults = React.useCallback(async (q: string) => {
    setIsLoading(true);
    setHasError(false);
    try {
      const res = await getProducts({ q: q.trim() || undefined, limit: 24 });
      setProducts(res.items);
      setTotal(res.total);
    } catch {
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setInputQuery(initialQuery);
      void fetchResults(initialQuery);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [initialQuery, fetchResults]);

  const submitQuery = (nextQuery: string) => {
    const trimmed = nextQuery.trim();
    if (!trimmed) {
      router.push("/search");
      return;
    }
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <main className="min-h-screen bg-white text-black py-8 md:py-12">
      <div className="container flex flex-col gap-6">
        <SectionHeader
          eyebrow={searchConfig.resultsEyebrow}
          title={searchConfig.resultsTitle}
        />

        <SearchBar
          value={inputQuery}
          onChange={setInputQuery}
          onSubmit={submitQuery}
          placeholder={searchConfig.placeholder}
          isLoading={isLoading}
        />

        {!isLoading && !hasError && (
          <p className="text-xs font-medium text-gray-600">
            {initialQuery.trim()
              ? `${total} results for "${initialQuery.trim()}"`
              : `${total} products available`}
          </p>
        )}

        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <SkeletonCard key={idx} />
            ))}
          </div>
        ) : hasError ? (
          <EmptyState
            icon={<SearchX className="h-5 w-5" />}
            title={searchConfig.errorTitle}
            description={searchConfig.errorDescription}
            actionLabel={searchConfig.retryLabel}
            onAction={() => void fetchResults(initialQuery)}
          />
        ) : products.length === 0 ? (
          <div className="flex flex-col gap-6">
            <EmptyState
              icon={<SearchX className="h-5 w-5" />}
              title={searchConfig.emptyTitle}
              description={searchConfig.emptyDescription}
            />
            <div className="flex flex-col gap-3">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-600">
                {searchConfig.trendingHeading}
              </p>
              <div className="flex flex-wrap gap-2">
                {searchConfig.trendingQueries.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => submitQuery(term)}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-[2px] border border-gray-300 bg-white px-3.5 text-xs font-semibold text-black hover:border-black cursor-pointer"
                  >
                    <TrendingUp
                      className="h-3.5 w-3.5 text-accent"
                      aria-hidden="true"
                    />
                    <span>{term}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickAdd={setQuickAddProduct}
              />
            ))}
          </div>
        )}
      </div>

      <QuickAddSheet
        product={quickAddProduct}
        onClose={() => setQuickAddProduct(null)}
      />
    </main>
  );
}
