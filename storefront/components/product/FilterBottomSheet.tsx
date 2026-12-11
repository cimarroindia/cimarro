"use client";

import * as React from "react";
import { collectionConfig } from "@/config/collections";
import { getProducts } from "@/lib/api/products";
import { cn } from "@/lib/utils";
import type { ProductFilterFacets } from "@/types";
import { Button } from "@/components/ui/button";
import { BottomSheet } from "@/components/shared/BottomSheet";
import {
  createEmptyFilters,
  FilterSectionContent,
  type ActiveFiltersState,
  type FilterSectionId,
} from "./FilterControls";

export interface FilterBottomSheetProps {
  open: boolean;
  category?: string;
  facets: ProductFilterFacets;
  appliedFilters: ActiveFiltersState;
  onApply: (next: ActiveFiltersState) => void;
  onClose: () => void;
}

/**
 * Mobile Filter BottomSheet with left category rail, right options panel, and live result count footer.
 */
export function FilterBottomSheet({
  open,
  category,
  facets,
  appliedFilters,
  onApply,
  onClose,
}: FilterBottomSheetProps) {
  const [draft, setDraft] = React.useState<ActiveFiltersState>(appliedFilters);
  const [activeCategory, setActiveCategory] =
    React.useState<FilterSectionId>("size");
  const [liveCount, setLiveCount] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (!open) {
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      if (!cancelled) {
        setDraft(appliedFilters);
      }
      try {
        const res = await getProducts({
          category,
          sizes: draft.sizes,
          colors: draft.colors,
          priceRange: draft.priceRange,
          minDiscount: draft.minDiscount || undefined,
          fits: draft.fits,
          fabrics: draft.fabrics,
          inStockOnly: draft.inStockOnly,
          limit: 1,
        });
        if (!cancelled) {
          setLiveCount(res.total);
        }
      } catch {
        if (!cancelled) {
          setLiveCount(null);
        }
      }
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, category, draft, appliedFilters]);

  const handleClear = () => {
    setDraft(createEmptyFilters(facets));
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={collectionConfig.filterSheetTitle}
    >
      <div className="-mx-5 -mb-5 mt-1">
        <div className="flex h-[58vh] min-h-[340px] border-b border-gray-200">
        {/* Left Category Rail */}
        <ul className="w-32 shrink-0 divide-y divide-gray-200 border-r border-gray-200 bg-gray-50 overflow-y-auto">
          {collectionConfig.filterCategories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={cn(
                    "flex min-h-12 w-full items-center px-3 text-left text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer",
                    active
                      ? "bg-white text-accent border-l-2 border-accent"
                      : "text-gray-700 hover:text-black"
                  )}
                >
                  {cat.label}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Right Options Panel */}
        <div className="flex-1 overflow-y-auto p-4">
          <FilterSectionContent
            sectionId={activeCategory}
            facets={facets}
            filters={draft}
            onChange={setDraft}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center gap-3 p-4 bg-white">
        <Button
          variant="secondary"
          className="flex-1"
          onClick={handleClear}
        >
          {collectionConfig.clearAllLabel}
        </Button>
        <Button
          variant="primary"
          className="flex-1"
          onClick={() => {
            onApply(draft);
            onClose();
          }}
        >
          {liveCount !== null
            ? `${collectionConfig.showResultsPrefix} ${liveCount} ${collectionConfig.showResultsSuffix}`
            : collectionConfig.filterLabel}
        </Button>
      </div>
      </div>
    </BottomSheet>
  );
}
