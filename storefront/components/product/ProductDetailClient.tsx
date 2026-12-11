"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Heart, Ruler } from "lucide-react";
import { pdpConfig } from "@/config/product";
import { siteConfig } from "@/config/site";
import { triggerHaptic } from "@/lib/haptics";
import { formatDiscount } from "@/lib/format";
import { useIsMounted } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useRecentlyViewedStore } from "@/store/recently-viewed";
import { useUiStore } from "@/store/ui";
import { useWishlistStore } from "@/store/wishlist";
import type { Product, SizeCode } from "@/types";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { BottomSheet } from "@/components/shared/BottomSheet";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { ColorSwatch } from "@/components/shared/ColorSwatch";
import { PriceBlock } from "@/components/shared/PriceBlock";
import { Rating } from "@/components/shared/Rating";
import { SizeChip } from "@/components/shared/SizeChip";
import { useToast } from "@/components/shared/ToastProvider";
import { ImageGallery } from "./ImageGallery";
import { OffersSection } from "./OffersSection";
import { PincodeChecker } from "./PincodeChecker";
import { ProductCarouselSection } from "./ProductCarouselSection";
import { ReviewsSection } from "./ReviewsSection";

export interface ProductDetailClientProps {
  product: Product;
  completeLookProducts: readonly Product[];
  relatedProducts: readonly Product[];
}

/**
 * Full Product Detail Page client view with gallery, selectors, pincode check, reviews, carousels, and sticky CTA.
 */
export function ProductDetailClient({
  product,
  completeLookProducts,
  relatedProducts,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const addItem = useCartStore((s) => s.addItem);
  const triggerBagBump = useUiStore((s) => s.triggerBagBump);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const isWishlistedStore = useWishlistStore((s) =>
    s.productIds.includes(product.id)
  );
  const addRecentlyViewed = useRecentlyViewedStore((s) => s.addProduct);
  const recentlyViewedAll = useRecentlyViewedStore((s) => s.items);

  const mounted = useIsMounted();
  const [selectedColor, setSelectedColor] = React.useState(
    product.colors[0]?.name ?? ""
  );
  const [selectedSize, setSelectedSize] = React.useState<SizeCode | null>(null);
  const [shakeTrigger, setShakeTrigger] = React.useState(0);
  const [justAdded, setJustAdded] = React.useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = React.useState(false);

  React.useEffect(() => {
    addRecentlyViewed(product);
  }, [product, addRecentlyViewed]);

  const isWishlisted = mounted && isWishlistedStore;
  const recentlyViewed = mounted
    ? recentlyViewedAll.filter((p) => p.id !== product.id)
    : [];

  const selectedSizeEntry = product.sizes.find((s) => s.size === selectedSize);
  const showLowStock =
    Boolean(selectedSizeEntry) &&
    selectedSizeEntry!.stock > 0 &&
    selectedSizeEntry!.stock <= 5;

  const handleAddToBag = () => {
    if (justAdded) {
      router.push("/bag");
      return;
    }

    if (!selectedSize) {
      triggerHaptic("error");
      setShakeTrigger((prev) => prev + 1);
      showToast(pdpConfig.selectSizeToast, "error");
      return;
    }

    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      mrp: product.mrp,
      image: product.images[0],
      size: selectedSize,
      color: selectedColor || product.colors[0]?.name || "Default",
      quantity: 1,
    });

    triggerHaptic("success");
    triggerBagBump();
    setJustAdded(true);
    showToast(pdpConfig.addedToBagToast, "success");
  };

  const accordionItems = [
    {
      id: "details",
      title: pdpConfig.accordions.detailsTitle,
      content: `Fabric: ${product.fabric}. Fit: ${product.fit}. Wash Care: ${pdpConfig.accordions.washCareDefault}`,
    },
    {
      id: "description",
      title: pdpConfig.accordions.descriptionTitle,
      content: product.description,
    },
    {
      id: "returns",
      title: pdpConfig.accordions.returnsTitle,
      content: pdpConfig.accordions.returnsBody,
    },
    {
      id: "shipping",
      title: pdpConfig.accordions.shippingTitle,
      content: pdpConfig.accordions.shippingBody,
    },
  ];

  return (
    <main className="min-h-screen overflow-x-clip bg-white text-black pb-24 lg:pb-12">
      <div className="container pt-4 md:pt-6">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            {
              label: product.category.replace(/-/g, " "),
              href: `/collections/${product.category}`,
            },
            { label: product.name, href: `/product/${product.slug}` },
          ]}
        />

        {/* Top 2-Column Layout */}
        <div className="mt-4 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-7 lg:sticky lg:top-20 lg:self-start">
            <ImageGallery images={product.images} productName={product.name} />
          </div>

          <div className="min-w-0 flex flex-col gap-6 lg:col-span-5">
            {/* Info Block */}
            <div className="flex flex-col gap-2 border-b border-gray-200 pb-5">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-gray-600">
                {siteConfig.brandName}
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-black md:text-3xl">
                {product.name}
              </h1>
              <Rating
                value={product.rating}
                count={pdpConfig.reviews.sampleReviews.length}
              />
              <PriceBlock
                price={product.price}
                mrp={product.mrp}
                discountLabel={formatDiscount(product.discountPercent)}
                className="mt-1"
              />
              <p className="text-xs text-gray-600">
                {pdpConfig.inclusiveOfTaxes}
              </p>
            </div>

            {/* Color Selector */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-black">
                {pdpConfig.colorLabel}:{" "}
                <span className="font-normal text-gray-600">
                  {selectedColor}
                </span>
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {product.colors.map((color, idx) => {
                  const sibling = relatedProducts[idx];
                  if (sibling && idx > 0) {
                    return (
                      <Link
                        key={color.name}
                        href={`/product/${sibling.slug}`}
                        aria-label={`${color.name} — ${sibling.name}`}
                        className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-[2px] border border-transparent p-1 hover:border-gray-300"
                      >
                        <span
                          aria-hidden="true"
                          className="h-7 w-7 rounded-[2px] border border-gray-300"
                          style={{ backgroundColor: color.hex }}
                        />
                      </Link>
                    );
                  }
                  return (
                    <ColorSwatch
                      key={color.name}
                      name={color.name}
                      hex={color.hex}
                      selected={selectedColor === color.name}
                      onSelect={() => setSelectedColor(color.name)}
                    />
                  );
                })}
              </div>
            </div>

            {/* Size Selector (shakes if Add to Bag clicked without size) */}
            <motion.div
              key={shakeTrigger}
              animate={
                shakeTrigger > 0 ? { x: [0, -8, 8, -6, 6, 0] } : undefined
              }
              transition={{ duration: 0.35 }}
              className="flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-black">
                  {pdpConfig.sizeLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-black underline underline-offset-4 hover:text-accent cursor-pointer"
                >
                  <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{pdpConfig.sizeGuideLabel}</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <SizeChip
                    key={s.size}
                    label={s.size}
                    selected={selectedSize === s.size}
                    outOfStock={s.stock <= 0}
                    onSelect={() => {
                      setSelectedSize(s.size);
                      setJustAdded(false);
                    }}
                  />
                ))}
              </div>

              {showLowStock && selectedSizeEntry && (
                <p className="text-xs font-semibold text-accent">
                  {pdpConfig.lowStockPrefix} {selectedSizeEntry.stock}{" "}
                  {pdpConfig.lowStockSuffix}
                </p>
              )}
            </motion.div>

            {/* Desktop Inline CTA + Mobile Sticky Bar */}
            <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-gray-200 bg-white/95 p-3 backdrop-blur-md lg:static lg:border-0 lg:bg-transparent lg:p-0">
              <IconButton
                variant="outline"
                aria-label={
                  isWishlisted
                    ? pdpConfig.wishlistRemoveLabel
                    : pdpConfig.wishlistAddLabel
                }
                aria-pressed={isWishlisted}
                onClick={() => toggleWishlist(product.id)}
              >
                <Heart
                  className={cn(
                    "h-5 w-5",
                    isWishlisted ? "fill-price-red text-price-red" : "text-black"
                  )}
                  aria-hidden="true"
                />
              </IconButton>

              <Button
                variant={justAdded ? "accent" : "primary"}
                className="flex-1"
                onClick={handleAddToBag}
              >
                {justAdded ? pdpConfig.goToBagLabel : pdpConfig.addToBagLabel}
              </Button>
            </div>

            {/* Pincode Delivery Check */}
            <PincodeChecker />

            {/* Offers */}
            <OffersSection />

            {/* Accordions */}
            <Accordion items={accordionItems} defaultOpenId="details" />
          </div>
        </div>

        {/* Reviews */}
        <ReviewsSection productId={product.id} rating={product.rating} />

        {/* Carousels */}
        <ProductCarouselSection
          eyebrow={pdpConfig.carousels.completeLookEyebrow}
          title={pdpConfig.carousels.completeLookTitle}
          products={completeLookProducts}
        />

        <ProductCarouselSection
          eyebrow={pdpConfig.carousels.relatedEyebrow}
          title={pdpConfig.carousels.relatedTitle}
          products={relatedProducts}
        />

        <ProductCarouselSection
          eyebrow={pdpConfig.carousels.recentEyebrow}
          title={pdpConfig.carousels.recentTitle}
          products={recentlyViewed}
        />
      </div>

      {/* Size Guide BottomSheet */}
      <BottomSheet
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        title={pdpConfig.sizeGuideTitle}
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-gray-300 bg-gray-50">
                {pdpConfig.sizeChart.headers.map((head) => (
                  <th
                    key={head}
                    className="px-3 py-2.5 font-bold uppercase tracking-wider text-black"
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {pdpConfig.sizeChart.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, idx) => (
                    <td
                      key={idx}
                      className={cn(
                        "px-3 py-2.5",
                        idx === 0 ? "font-semibold text-black" : "text-gray-700"
                      )}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </BottomSheet>
    </main>
  );
}
