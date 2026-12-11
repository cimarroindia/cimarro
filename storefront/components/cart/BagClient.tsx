"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, type PanInfo } from "framer-motion";
import {
  AlertTriangle,
  Heart,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from "lucide-react";
import { bagConfig } from "@/config/bag";
import { getProductById } from "@/lib/api/products";
import { formatDiscount, formatINR } from "@/lib/format";
import {
  AVAILABLE_COUPONS,
  calculateBagPricing,
  validateCoupon,
} from "@/lib/pricing";
import { useIsMounted } from "@/lib/hooks";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import type { CartItem, Product } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SkeletonCard } from "@/components/ui/skeleton";
import { ProductCarouselSection } from "@/components/product/ProductCarouselSection";
import { EmptyState } from "@/components/shared/EmptyState";
import { PriceBlock } from "@/components/shared/PriceBlock";
import { QuantityStepper } from "@/components/shared/QuantityStepper";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { useToast } from "@/components/shared/ToastProvider";

interface ItemValidation {
  maxStock: number;
  outOfStock: boolean;
  priceChanged: boolean;
  quantityAdjusted: boolean;
}

export interface BagClientProps {
  suggestedProducts: readonly Product[];
}

/**
 * Shopping Bag page with swipe-to-delete + Undo, stock/price re-validation, coupons, and pricing.
 */
export function BagClient({ suggestedProducts }: BagClientProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const items = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const hasWishlist = useWishlistStore((s) => s.hasItem);

  const mounted = useIsMounted();
  const [validations, setValidations] = React.useState<
    Record<string, ItemValidation>
  >({});
  const [couponInput, setCouponInput] = React.useState("");
  const [appliedCoupon, setAppliedCoupon] = React.useState<string | null>(null);
  const [couponError, setCouponError] = React.useState<string | undefined>();
  const [lastDeleted, setLastDeleted] = React.useState<CartItem | null>(null);

  // Stock & price re-validation on load
  const itemSignature = items
    .map((i) => `${i.productId}:${i.size}:${i.color}:${i.quantity}:${i.price}`)
    .join("|");

  React.useEffect(() => {
    if (!mounted || items.length === 0) {
      return;
    }

    let cancelled = false;

    async function revalidate() {
      const uniqueIds = Array.from(new Set(items.map((i) => i.productId)));
      const fetched = await Promise.all(
        uniqueIds.map((id) => getProductById(id))
      );
      if (cancelled) {
        return;
      }

      const productMap = new Map<string, Product>();
      for (const p of fetched) {
        if (p) {
          productMap.set(p.id, p);
        }
      }

      const nextMap: Record<string, ItemValidation> = {};
      for (const item of items) {
        const key = `${item.productId}-${item.size}-${item.color}`;
        const fresh = productMap.get(item.productId);
        if (!fresh) {
          continue;
        }
        const sizeObj = fresh.sizes.find((s) => s.size === item.size);
        const stock = sizeObj?.stock ?? 0;
        const outOfStock = stock <= 0;
        const maxStock = Math.min(10, stock);
        const quantityAdjusted = !outOfStock && item.quantity > maxStock;

        if (quantityAdjusted) {
          updateQuantity(item.productId, item.size, item.color, maxStock);
        }

        nextMap[key] = {
          maxStock: Math.max(1, maxStock),
          outOfStock,
          priceChanged: fresh.price !== item.price,
          quantityAdjusted,
        };
      }
      setValidations(nextMap);
    }

    void revalidate();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, itemSignature]);

  const pricing = React.useMemo(
    () => calculateBagPricing(items, appliedCoupon),
    [items, appliedCoupon]
  );

  const handleDeleteWithUndo = (item: CartItem) => {
    removeItem(item.productId, item.size, item.color);
    setLastDeleted(item);
    showToast(bagConfig.removedToast, "default");
  };

  const handleUndoDelete = () => {
    if (!lastDeleted) {
      return;
    }
    addItem(lastDeleted);
    setLastDeleted(null);
  };

  const handleMoveToWishlist = (item: CartItem) => {
    if (!hasWishlist(item.productId)) {
      toggleWishlist(item.productId);
    }
    removeItem(item.productId, item.size, item.color);
    showToast(bagConfig.movedToWishlistToast, "success");
  };

  const handleApplyCoupon = (codeToApply: string) => {
    const check = validateCoupon(codeToApply, pricing.sellingSubtotal);
    if (!check.valid) {
      setCouponError(check.error);
      return;
    }
    setCouponError(undefined);
    setAppliedCoupon(check.code);
    setCouponInput(check.code);
    showToast(`${bagConfig.couponAppliedToast}: ${check.code}`, "success");
  };

  if (!mounted) {
    return (
      <main className="container py-8">
        <div className="grid gap-4 md:grid-cols-2">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-black pb-32 lg:pb-12">
      <div className="container py-8 md:py-12 flex flex-col gap-6">
        <div className="flex items-end justify-between">
          <SectionHeader eyebrow={bagConfig.eyebrow} title={bagConfig.title} />
          <span className="text-xs font-semibold text-gray-600">
            {items.reduce((sum, i) => sum + i.quantity, 0)} items
          </span>
        </div>

        {/* Undo Banner */}
        {lastDeleted && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-[2px] border border-gray-300 bg-gray-50 px-4 py-3 text-xs"
          >
            <span>
              {bagConfig.removedToast}: <strong>{lastDeleted.name}</strong>
            </span>
            <button
              type="button"
              onClick={handleUndoDelete}
              className="font-bold uppercase tracking-wider text-accent hover:underline underline-offset-4 cursor-pointer"
            >
              {bagConfig.undoLabel}
            </button>
          </div>
        )}

        {items.length === 0 ? (
          <div className="flex flex-col gap-10">
            <EmptyState
              icon={<ShoppingBag className="h-5 w-5" />}
              title={bagConfig.emptyTitle}
              description={bagConfig.emptyDescription}
              actionLabel={bagConfig.emptyCtaLabel}
              onAction={() => router.push("/collections/bestsellers")}
            />

            <ProductCarouselSection
              eyebrow={bagConfig.suggestionsEyebrow}
              title={bagConfig.suggestionsTitle}
              products={suggestedProducts}
            />
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left Column: Free Delivery Bar + Line Items */}
            <div className="flex flex-col gap-5 lg:col-span-7">
              {/* Free Delivery Progress Bar */}
              <div className="rounded-[2px] border border-gray-200 bg-gray-50 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-black">
                  <Truck className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>
                    {pricing.freeDeliveryRemaining === 0
                      ? bagConfig.freeDeliveryUnlocked
                      : `${bagConfig.freeDeliveryPrefix} ${formatINR(pricing.freeDeliveryRemaining)} ${bagConfig.freeDeliverySuffix}`}
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                  <div
                    className="h-full bg-accent transition-all duration-300"
                    style={{ width: `${pricing.freeDeliveryProgress}%` }}
                  />
                </div>
              </div>

              {/* Line Items */}
              <div className="divide-y divide-gray-200 border-y border-gray-200">
                {items.map((item) => {
                  const key = `${item.productId}-${item.size}-${item.color}`;
                  const validation = validations[key];
                  const discountPct =
                    item.mrp > item.price
                      ? Math.round(((item.mrp - item.price) / item.mrp) * 100)
                      : 0;

                  const handleSwipeEnd = (
                    _e: MouseEvent | TouchEvent | PointerEvent,
                    info: PanInfo
                  ) => {
                    if (info.offset.x < -80) {
                      handleDeleteWithUndo(item);
                    }
                  };

                  return (
                    <motion.div
                      key={key}
                      drag="x"
                      dragConstraints={{ left: -120, right: 0 }}
                      dragElastic={0.15}
                      onDragEnd={handleSwipeEnd}
                      className="flex flex-col gap-3 py-4 bg-white"
                    >
                      <div className="flex gap-3.5">
                        <Link
                          href={`/product/${item.slug}`}
                          className="relative h-28 w-22 shrink-0 overflow-hidden rounded-[2px] border border-gray-200 bg-gray-100"
                        >
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="88px"
                            className="object-cover"
                          />
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                          <div>
                            <Link
                              href={`/product/${item.slug}`}
                              className="truncate block text-sm font-semibold text-black hover:underline underline-offset-4"
                            >
                              {item.name}
                            </Link>
                            <p className="mt-0.5 text-xs text-gray-600">
                              Size: {item.size} · Color: {item.color}
                            </p>
                            <PriceBlock
                              price={item.price * item.quantity}
                              mrp={item.mrp * item.quantity}
                              discountLabel={formatDiscount(discountPct)}
                              className="mt-1.5"
                            />
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <QuantityStepper
                              value={item.quantity}
                              min={1}
                              max={validation?.maxStock ?? 10}
                              disabled={validation?.outOfStock}
                              onChange={(nextQty) =>
                                updateQuantity(
                                  item.productId,
                                  item.size,
                                  item.color,
                                  nextQty
                                )
                              }
                            />

                            <div className="flex items-center gap-3 text-xs">
                              <button
                                type="button"
                                onClick={() => handleMoveToWishlist(item)}
                                className="inline-flex min-h-10 items-center gap-1 text-gray-700 hover:text-black cursor-pointer"
                              >
                                <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{bagConfig.moveToWishlistLabel}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteWithUndo(item)}
                                aria-label={`${bagConfig.removeLabel} ${item.name}`}
                                className="inline-flex min-h-10 items-center gap-1 text-gray-600 hover:text-price-red cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{bagConfig.removeLabel}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Inline Stock / Price Warnings */}
                      {validation?.outOfStock && (
                        <p className="flex items-center gap-1.5 rounded-[2px] bg-peach px-3 py-2 text-xs font-semibold text-price-red">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          <span>{bagConfig.stockOutWarning}</span>
                        </p>
                      )}
                      {validation?.quantityAdjusted && (
                        <p className="flex items-center gap-1.5 rounded-[2px] bg-peach px-3 py-2 text-xs font-semibold text-black">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-accent" />
                          <span>
                            {bagConfig.stockLowPrefix} {validation.maxStock}{" "}
                            {bagConfig.stockLowSuffix}
                          </span>
                        </p>
                      )}
                      {validation?.priceChanged && (
                        <p className="flex items-center gap-1.5 rounded-[2px] bg-gray-100 px-3 py-2 text-xs text-gray-800">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-accent" />
                          <span>{bagConfig.priceChangedWarning}</span>
                        </p>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Coupon & Price Summary */}
            <div className="flex flex-col gap-5 lg:col-span-5">
              {/* Coupon Box */}
              <section className="rounded-[2px] border border-gray-200 p-4 flex flex-col gap-3">
                <h2 className="text-xs font-bold uppercase tracking-wider text-black">
                  {bagConfig.couponHeading}
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleApplyCoupon(couponInput);
                  }}
                  className="flex items-start gap-2"
                >
                  <div className="flex-1">
                    <Input
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value.toUpperCase());
                        if (couponError) {
                          setCouponError(undefined);
                        }
                      }}
                      placeholder={bagConfig.couponPlaceholder}
                      error={couponError}
                    />
                  </div>
                  {appliedCoupon ? (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        setAppliedCoupon(null);
                        setCouponInput("");
                        setCouponError(undefined);
                      }}
                    >
                      {bagConfig.removeCouponLabel}
                    </Button>
                  ) : (
                    <Button type="submit" variant="primary">
                      {bagConfig.applyLabel}
                    </Button>
                  )}
                </form>

                <div className="flex flex-col gap-2 pt-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-600">
                    {bagConfig.availableCouponsLabel}
                  </span>
                  {AVAILABLE_COUPONS.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => handleApplyCoupon(c.code)}
                      className="flex items-center justify-between rounded-[2px] border border-dashed border-gray-300 bg-gray-50 px-3 py-2 text-left text-xs hover:border-black cursor-pointer"
                    >
                      <div>
                        <span className="font-bold text-black">{c.code}</span>
                        <span className="ml-2 text-gray-600">{c.description}</span>
                      </div>
                      <Tag className="h-3.5 w-3.5 shrink-0 text-accent" />
                    </button>
                  ))}
                </div>
              </section>

              {/* Price Summary */}
              <section className="rounded-[2px] border border-gray-200 p-4 flex flex-col gap-3">
                <h2 className="text-xs font-bold uppercase tracking-wider text-black">
                  {bagConfig.summaryHeading}
                </h2>

                <div className="flex flex-col gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">{bagConfig.mrpTotalLabel}</span>
                    <span>{formatINR(pricing.mrpTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      {bagConfig.productDiscountLabel}
                    </span>
                    <span className="text-price-red">
                      -{formatINR(pricing.productDiscount)}
                    </span>
                  </div>
                  {pricing.couponDiscount > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        {bagConfig.couponDiscountLabel} ({pricing.appliedCoupon})
                      </span>
                      <span className="text-price-red">
                        -{formatINR(pricing.couponDiscount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">{bagConfig.deliveryLabel}</span>
                    <span>
                      {pricing.deliveryFee === 0
                        ? bagConfig.deliveryFreeLabel
                        : formatINR(pricing.deliveryFee)}
                    </span>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-3 flex items-baseline justify-between">
                  <div>
                    <span className="text-base font-bold text-black">
                      {bagConfig.totalPayableLabel}
                    </span>
                    <p className="text-[11px] text-gray-600">
                      {bagConfig.gstNotePrefix} {formatINR(pricing.gstIncluded)}{" "}
                      {bagConfig.gstNoteSuffix}
                    </p>
                  </div>
                  <span className="text-lg font-bold text-black">
                    {formatINR(pricing.totalPayable)}
                  </span>
                </div>

                {pricing.totalSavings > 0 && (
                  <div className="rounded-[2px] bg-peach px-3 py-2 text-xs font-semibold text-black">
                    {bagConfig.youSavePrefix} {formatINR(pricing.totalSavings)}{" "}
                    {bagConfig.youSaveSuffix}
                  </div>
                )}

                {/* Sticky Bottom Bar on Mobile (above BottomNav) + Inline on Desktop */}
                <div className="fixed inset-x-0 bottom-[calc(76px+env(safe-area-inset-bottom))] z-30 flex items-center justify-between gap-4 border-t border-gray-200 bg-white/95 p-3 backdrop-blur-md lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:pt-2">
                  <div className="lg:hidden">
                    <p className="text-[11px] uppercase tracking-wider text-gray-600">
                      {bagConfig.totalPayableLabel}
                    </p>
                    <p className="text-base font-bold text-black">
                      {formatINR(pricing.totalPayable)}
                    </p>
                  </div>
                  <Link href="/checkout" className="flex-1 lg:w-full">
                    <Button variant="primary" className="w-full">
                      {bagConfig.checkoutLabel}
                    </Button>
                  </Link>
                </div>
              </section>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
