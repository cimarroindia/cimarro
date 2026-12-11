import type { ProductSort } from "@/types";

export const collectionConfig = {
  breadcrumbHome: "Home",
  sortLabel: "Sort",
  filterLabel: "Filter",
  sortSheetTitle: "Sort By",
  filterSheetTitle: "Filters",
  clearAllLabel: "Clear all",
  clearFiltersLabel: "Clear filters",
  showResultsPrefix: "Show",
  showResultsSuffix: "results",
  inStockLabel: "In stock only",
  endOfResults: "You've reached the end of the collection.",
  emptyTitle: "No matching pieces",
  emptyDescription: "Try removing a filter or resetting all filters to view more items.",
  errorTitle: "Could not load collection",
  errorDescription: "Something went wrong while fetching products.",
  retryLabel: "Retry",
  sortOptions: [
    { value: "featured" as ProductSort, label: "Relevance" },
    { value: "newest" as ProductSort, label: "New arrivals" },
    { value: "price_asc" as ProductSort, label: "Price: Low to high" },
    { value: "price_desc" as ProductSort, label: "Price: High to low" },
    { value: "discount_desc" as ProductSort, label: "Discount" },
    { value: "rating" as ProductSort, label: "Rating" },
  ],
  filterCategories: [
    { id: "size", label: "Size" },
    { id: "color", label: "Color" },
    { id: "price", label: "Price" },
    { id: "discount", label: "Discount" },
    { id: "fit", label: "Fit" },
    { id: "fabric", label: "Fabric" },
    { id: "availability", label: "Availability" },
  ] as const,
  discountOptions: [
    { value: "0", label: "Any discount" },
    { value: "10", label: "10% & above" },
    { value: "30", label: "30% & above" },
    { value: "50", label: "50% & above" },
  ] as const,
  specialCollections: {
    all: {
      title: "All Menswear",
      description: "Every Cimarro shirt, trouser, tee, denim, and outerwear piece.",
    },
    "new-arrivals": {
      title: "New Arrivals",
      description: "Latest Autumn / Winter 26 silhouettes and seasonal fabrics.",
    },
    new: {
      title: "New Arrivals",
      description: "Latest Autumn / Winter 26 silhouettes and seasonal fabrics.",
    },
    bestsellers: {
      title: "Bestsellers",
      description: "Most-loved everyday staples across India.",
    },
  } as Record<string, { title: string; description: string }>,
} as const;
