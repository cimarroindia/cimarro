"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { collectionConfig } from "@/config/collections";
import { cn } from "@/lib/utils";
import type { ProductFilterFacets } from "@/types";
import {
  countActiveFilters,
  createEmptyFilters,
  FilterSectionContent,
  type ActiveFiltersState,
} from "./FilterControls";

export interface FilterSidebarProps {
  facets: ProductFilterFacets;
  filters: ActiveFiltersState;
  onChange: (next: ActiveFiltersState) => void;
}

/**
 * Desktop left sidebar filter panel with collapsible sections.
 */
export function FilterSidebar({
  facets,
  filters,
  onChange,
}: FilterSidebarProps) {
  const [openSections, setOpenSections] = React.useState<Set<string>>(
    () => new Set(["size", "color", "price", "discount"])
  );

  const activeCount = countActiveFilters(filters, facets);

  const toggleSection = (id: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <aside
      aria-label={collectionConfig.filterSheetTitle}
      className="hidden lg:block lg:w-64 shrink-0"
    >
      <div className="flex items-center justify-between border-b border-gray-200 pb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-black">
          {collectionConfig.filterSheetTitle}
        </span>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={() => onChange(createEmptyFilters(facets))}
            className="text-xs font-semibold text-accent hover:underline underline-offset-4 cursor-pointer"
          >
            {collectionConfig.clearAllLabel}
          </button>
        )}
      </div>

      <div className="divide-y divide-gray-200 border-b border-gray-200">
        {collectionConfig.filterCategories.map((cat) => {
          const isOpen = openSections.has(cat.id);
          return (
            <div key={cat.id} className="py-2">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleSection(cat.id)}
                className="flex min-h-11 w-full items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-black hover:text-accent cursor-pointer"
              >
                <span>{cat.label}</span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 transition-transform duration-200",
                    isOpen && "rotate-180"
                  )}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="pb-3 pt-2">
                  <FilterSectionContent
                    sectionId={cat.id}
                    facets={facets}
                    filters={filters}
                    onChange={onChange}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
