"use client";

import { collectionConfig } from "@/config/collections";
import { formatINR } from "@/lib/format";
import type { ProductFilterFacets, SizeCode } from "@/types";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup } from "@/components/ui/radio-group";
import { ColorSwatch } from "@/components/shared/ColorSwatch";
import { SizeChip } from "@/components/shared/SizeChip";

export type FilterSectionId =
  | "size"
  | "color"
  | "price"
  | "discount"
  | "fit"
  | "fabric"
  | "availability";

export interface ActiveFiltersState {
  sizes: SizeCode[];
  colors: string[];
  priceRange: [number, number];
  minDiscount: number;
  fits: string[];
  fabrics: string[];
  inStockOnly: boolean;
}

export function createEmptyFilters(facets: ProductFilterFacets): ActiveFiltersState {
  return {
    sizes: [],
    colors: [],
    priceRange: [facets.minPrice, facets.maxPrice],
    minDiscount: 0,
    fits: [],
    fabrics: [],
    inStockOnly: false,
  };
}

export function countActiveFilters(
  filters: ActiveFiltersState,
  facets: ProductFilterFacets
): number {
  let count = 0;
  count += filters.sizes.length;
  count += filters.colors.length;
  if (
    filters.priceRange[0] > facets.minPrice ||
    filters.priceRange[1] < facets.maxPrice
  ) {
    count += 1;
  }
  if (filters.minDiscount > 0) {
    count += 1;
  }
  count += filters.fits.length;
  count += filters.fabrics.length;
  if (filters.inStockOnly) {
    count += 1;
  }
  return count;
}

function toggleArrayItem<T>(list: readonly T[], item: T): T[] {
  return list.includes(item)
    ? list.filter((i) => i !== item)
    : [...list, item];
}

export interface FilterSectionContentProps {
  sectionId: FilterSectionId;
  facets: ProductFilterFacets;
  filters: ActiveFiltersState;
  onChange: (next: ActiveFiltersState) => void;
}

/**
 * Renders the controls for a single filter category (shared by mobile BottomSheet and desktop sidebar).
 */
export function FilterSectionContent({
  sectionId,
  facets,
  filters,
  onChange,
}: FilterSectionContentProps) {
  switch (sectionId) {
    case "size":
      return (
        <div className="flex flex-wrap gap-2">
          {facets.sizes.map((size) => (
            <SizeChip
              key={size}
              label={size}
              selected={filters.sizes.includes(size)}
              onSelect={() =>
                onChange({
                  ...filters,
                  sizes: toggleArrayItem(filters.sizes, size),
                })
              }
            />
          ))}
        </div>
      );

    case "color":
      return (
        <div className="flex flex-wrap gap-2">
          {facets.colors.map((color) => (
            <ColorSwatch
              key={color.name}
              name={color.name}
              hex={color.hex}
              selected={filters.colors.includes(color.name)}
              onSelect={() =>
                onChange({
                  ...filters,
                  colors: toggleArrayItem(filters.colors, color.name),
                })
              }
            />
          ))}
        </div>
      );

    case "price": {
      const [minVal, maxVal] = filters.priceRange;
      return (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between text-xs font-semibold text-black">
            <span>{formatINR(minVal)}</span>
            <span>{formatINR(maxVal)}</span>
          </div>
          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1 text-[11px] uppercase tracking-wider text-gray-600">
              <span>Min</span>
              <input
                type="range"
                min={facets.minPrice}
                max={facets.maxPrice}
                step={50}
                value={minVal}
                aria-label="Minimum price"
                onChange={(e) => {
                  const nextMin = Math.min(Number(e.target.value), maxVal);
                  onChange({ ...filters, priceRange: [nextMin, maxVal] });
                }}
                className="w-full accent-accent cursor-pointer"
              />
            </label>
            <label className="flex flex-col gap-1 text-[11px] uppercase tracking-wider text-gray-600">
              <span>Max</span>
              <input
                type="range"
                min={facets.minPrice}
                max={facets.maxPrice}
                step={50}
                value={maxVal}
                aria-label="Maximum price"
                onChange={(e) => {
                  const nextMax = Math.max(Number(e.target.value), minVal);
                  onChange({ ...filters, priceRange: [minVal, nextMax] });
                }}
                className="w-full accent-accent cursor-pointer"
              />
            </label>
          </div>
        </div>
      );
    }

    case "discount":
      return (
        <RadioGroup
          name={`discount-${sectionId}`}
          options={collectionConfig.discountOptions}
          value={String(filters.minDiscount)}
          onChange={(val) => onChange({ ...filters, minDiscount: Number(val) })}
        />
      );

    case "fit":
      return (
        <div className="flex flex-col">
          {facets.fits.map((fit) => (
            <Checkbox
              key={fit}
              label={fit}
              checked={filters.fits.includes(fit)}
              onChange={() =>
                onChange({
                  ...filters,
                  fits: toggleArrayItem(filters.fits, fit),
                })
              }
            />
          ))}
        </div>
      );

    case "fabric":
      return (
        <div className="flex flex-col">
          {facets.fabrics.map((fabric) => (
            <Checkbox
              key={fabric}
              label={fabric}
              checked={filters.fabrics.includes(fabric)}
              onChange={() =>
                onChange({
                  ...filters,
                  fabrics: toggleArrayItem(filters.fabrics, fabric),
                })
              }
            />
          ))}
        </div>
      );

    case "availability":
      return (
        <Checkbox
          label={collectionConfig.inStockLabel}
          checked={filters.inStockOnly}
          onChange={(e) =>
            onChange({ ...filters, inStockOnly: e.target.checked })
          }
        />
      );
  }
}
