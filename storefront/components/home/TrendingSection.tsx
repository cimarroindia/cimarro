"use client";

import * as React from "react";
import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { homeConfig, type TrendingTabConfig } from "@/config/home";
import { getProducts } from "@/lib/api/products";
import { triggerHaptic } from "@/lib/haptics";
import { useLiquidGlass } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/ui";
import type { Product } from "@/types";
import { Button } from "@/components/ui/button";
import { SkeletonCard } from "@/components/ui/skeleton";
import { ProductCard } from "@/components/product/ProductCard";
import { QuickAddSheet } from "@/components/product/QuickAddSheet";
import { EmptyState } from "@/components/shared/EmptyState";
import { ScrollableTabs } from "@/components/shared/ScrollableTabs";
import { SectionHeader } from "@/components/shared/SectionHeader";

export interface TrendingSectionProps {
  initialProducts: readonly Product[];
  tabs?: readonly TrendingTabConfig[];
}

/**
 * Sticky-tabbed trending product grid with skeleton loading, empty/error states, and quick-add sheet.
 */
export function TrendingSection({
  initialProducts,
  tabs = homeConfig.trendingSection.tabs,
}: TrendingSectionProps) {
  const [activeTab, setActiveTab] = React.useState<string>(tabs[0]?.id ?? "all");
  const [products, setProducts] = React.useState<readonly Product[]>(
    initialProducts
  );
  const [isLoading, setIsLoading] = React.useState(false);
  const stickyTabsRef = React.useRef<HTMLDivElement>(null);

  useLiquidGlass(stickyTabsRef, { scale: -60, chroma: 4 });
  const [hasError, setHasError] = React.useState(false);
  const [quickAddProduct, setQuickAddProduct] = React.useState<Product | null>(
    null
  );
  const isHeaderHidden = useUiStore((s) => s.isHeaderHidden);

  const loadTabProducts = React.useCallback(
    async (tabId: string) => {
      const tabConfig = tabs.find((t) => t.id === tabId);
    setIsLoading(true);
    setHasError(false);
    try {
      const result = await getProducts({
        category: tabConfig?.category,
        limit: 10,
      });
      setProducts(result.items);
    } catch {
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
    },
    [tabs]
  );

  const handleTabChange = (tabId: string) => {
    if (tabId === activeTab) {
      return;
    }
    setActiveTab(tabId);
    void loadTabProducts(tabId);
  };

  const activeConfig = tabs.find((t) => t.id === activeTab);
  const viewAllHref = activeConfig?.category
    ? `/collections/${activeConfig.category}`
    : "/menu";

  return (
    <section className="py-10 md:py-14">
      <div className="container flex flex-col gap-6">
        <SectionHeader
          eyebrow={homeConfig.trendingSection.eyebrow}
          title={homeConfig.trendingSection.title}
        />

        {/* Sticky Tabs below Header */}
        <div
          ref={stickyTabsRef}
          className={cn(
            "liquid-glass sticky z-30 -mx-4 px-4 transition-[top] duration-200 md:mx-0 md:px-0",
            isHeaderHidden ? "top-0" : "top-16"
          )}
        >
          <ScrollableTabs
            tabs={tabs}
            activeId={activeTab}
            onChange={(id) => {
              triggerHaptic("light");
              void handleTabChange(id);
            }}
            ariaLabel={homeConfig.trendingSection.title}
          />
        </div>

        {/* Product Grid Area with fixed min-height to avoid layout jump */}
        <div className="min-h-[420px]">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5 lg:gap-3">
              {Array.from({ length: 5 }).map((_, idx) => (
                <SkeletonCard key={idx} />
              ))}
            </div>
          ) : hasError ? (
            <EmptyState
              icon={<PackageSearch className="h-5 w-5" />}
              title={homeConfig.trendingSection.errorTitle}
              description={homeConfig.trendingSection.errorDescription}
              actionLabel={homeConfig.trendingSection.retryLabel}
              onAction={() => void loadTabProducts(activeTab)}
            />
          ) : products.length === 0 ? (
            <EmptyState
              icon={<PackageSearch className="h-5 w-5" />}
              title={homeConfig.trendingSection.emptyTitle}
              description={homeConfig.trendingSection.emptyDescription}
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5 lg:gap-3 transition-opacity duration-200">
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

        <div className="flex justify-center pt-2">
          <Link href={viewAllHref}>
            <Button variant="secondary">
              {homeConfig.trendingSection.viewAllLabel}
            </Button>
          </Link>
        </div>
      </div>

      <QuickAddSheet
        product={quickAddProduct}
        onClose={() => setQuickAddProduct(null)}
      />
    </section>
  );
}
