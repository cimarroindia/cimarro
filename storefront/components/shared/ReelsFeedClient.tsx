"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Heart,
  MapPin,
  Pause,
  Play,
  Share2,
  ShoppingBag,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { ReelRecord } from "@/lib/api/reels";
import { formatINR } from "@/lib/format";
import { triggerHaptic } from "@/lib/haptics";
import { useLiquidGlass } from "@/lib/hooks";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import type { Product, SizeCode, StoreLocation } from "@/types";
import { BottomSheet } from "./BottomSheet";
import { PriceBlock } from "./PriceBlock";
import { Rating } from "./Rating";
import { SizeChip } from "./SizeChip";
import { StoresClient } from "./StoresClient";
import { useToast } from "./ToastProvider";

interface ReelsFeedClientProps {
  reels: ReelRecord[];
  products: Product[];
  stores: StoreLocation[];
  showRetailStores: boolean;
}

interface FeedSlide {
  id: string;
  title: string;
  priceLabel: string | null;
  videoUrl: string | null;
  posterUrl: string | null;
  instagramUrl: string | null;
  product: Product | null;
}

function matchProductForReel(
  reel: ReelRecord,
  index: number,
  products: readonly Product[]
): Product | null {
  if (products.length === 0) {
    return null;
  }
  const needle = reel.title.toLowerCase();
  const exact = products.find(
    (p) =>
      needle.includes(p.name.toLowerCase()) ||
      p.name.toLowerCase().includes(needle) ||
      needle.includes(p.category.replace(/-/g, " "))
  );
  return exact ?? products[index % products.length] ?? null;
}

function ReelSlideItem({
  slide,
  isActive,
  muted,
  onToggleMute,
  onOpenProduct,
  onShare,
}: {
  slide: FeedSlide;
  isActive: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onOpenProduct: (product: Product) => void;
  onShare: (slide: FeedSlide) => void;
}) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [pausedByUser, setPausedByUser] = React.useState(false);

  const toggleItem = useWishlistStore((s) => s.toggleItem);
  const isWishlisted = useWishlistStore((s) =>
    slide.product ? s.hasItem(slide.product.id) : false
  );

  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    if (isActive && !pausedByUser) {
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isActive, pausedByUser]);

  const handleTapVideo = () => {
    if (!slide.videoUrl) {
      if (slide.product) {
        onOpenProduct(slide.product);
      }
      return;
    }
    setPausedByUser((prev) => !prev);
  };

  const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!slide.product) {
      return;
    }
    e.preventDefault();
    onOpenProduct(slide.product);
  };

  return (
    <div className="relative flex h-[calc(100dvh-4rem)] w-full snap-start snap-always items-center justify-center bg-black px-0 sm:py-4">
      <div
        onContextMenu={handleContextMenu}
        className="relative h-full w-full overflow-hidden bg-zinc-950 sm:max-w-[430px] sm:rounded-2xl sm:border sm:border-white/15 sm:shadow-2xl"
      >
        {/* Media Layer */}
        <div
          onClick={handleTapVideo}
          className="relative h-full w-full cursor-pointer select-none"
        >
          {slide.videoUrl ? (
            <video
              ref={videoRef}
              src={slide.videoUrl}
              muted={muted}
              loop
              playsInline
              preload="metadata"
              className="h-full w-full object-cover"
            />
          ) : slide.posterUrl ? (
            <Image
              src={slide.posterUrl}
              alt={slide.title}
              fill
              sizes="(max-width: 640px) 100vw, 430px"
              className="object-cover"
              priority={isActive}
            />
          ) : null}

          {/* Gradient Overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35"
          />

          {/* Center Pause Indicator */}
          {slide.videoUrl && pausedByUser && (
            <div className="pointer-events-none absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm">
              <Play className="ml-0.5 h-6 w-6" aria-hidden="true" />
            </div>
          )}
        </div>

        {/* Top-Right Mute Button (for video reels) */}
        {slide.videoUrl && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMute();
            }}
            aria-label={muted ? "Unmute video" : "Mute video"}
            className="absolute right-4 top-16 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md hover:bg-black cursor-pointer"
          >
            {muted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}

        {/* Right Action Rail (Instagram Reels style) */}
        <div className="absolute bottom-24 right-3 z-20 flex flex-col items-center gap-4 text-white sm:bottom-8">
          {slide.product && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (slide.product) {
                  toggleItem(slide.product.id);
                }
              }}
              aria-label={isWishlisted ? "Remove from wishlist" : "Save look"}
              className="flex flex-col items-center gap-1 cursor-pointer"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/50 backdrop-blur-md hover:bg-black/75">
                <Heart
                  className={
                    isWishlisted
                      ? "h-5 w-5 fill-accent text-accent"
                      : "h-5 w-5 text-white"
                  }
                  aria-hidden="true"
                />
              </span>
              <span className="text-[10px] font-semibold">Save</span>
            </button>
          )}

          {slide.product && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (slide.product) {
                  onOpenProduct(slide.product);
                }
              }}
              aria-label="Open product details"
              className="flex flex-col items-center gap-1 cursor-pointer"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-black shadow-lg hover:opacity-90">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-[10px] font-semibold">Shop</span>
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onShare(slide);
            }}
            aria-label="Share reel"
            className="flex flex-col items-center gap-1 cursor-pointer"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/50 backdrop-blur-md hover:bg-black/75">
              <Share2 className="h-5 w-5 text-white" aria-hidden="true" />
            </span>
            <span className="text-[10px] font-semibold">Share</span>
          </button>

          {slide.videoUrl && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPausedByUser((prev) => !prev);
              }}
              aria-label={pausedByUser ? "Play" : "Pause"}
              className="flex flex-col items-center gap-1 cursor-pointer"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/50 backdrop-blur-md hover:bg-black/75">
                {pausedByUser ? (
                  <Play className="h-5 w-5 text-white" aria-hidden="true" />
                ) : (
                  <Pause className="h-5 w-5 text-white" aria-hidden="true" />
                )}
              </span>
            </button>
          )}
        </div>

        {/* Bottom Caption & Shop Card */}
        <div className="pointer-events-none absolute inset-x-4 bottom-20 z-20 pr-16 text-white sm:bottom-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-peach">
            CIMARRO LOOKBOOK
          </p>
          <h2 className="mt-0.5 truncate text-lg font-bold tracking-tight">
            {slide.title}
          </h2>
          {slide.priceLabel && (
            <p className="text-sm font-semibold text-gray-200">
              {slide.priceLabel}
            </p>
          )}

          <div className="pointer-events-auto mt-3 flex flex-wrap items-center gap-2">
            {slide.product && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (slide.product) {
                    onOpenProduct(slide.product);
                  }
                }}
                className="inline-flex min-h-9 items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-black hover:bg-gray-100 cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Product Details</span>
              </button>
            )}

            {slide.instagramUrl && (
              <a
                href={slide.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/30 bg-black/50 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-black/75"
              >
                <span>Instagram</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Instagram-Reels-style vertical shopping feed for /stores.
 * Supports snap scrolling, auto-play, right-click for product details, and a Retail Stores drawer.
 */
export function ReelsFeedClient({
  reels,
  products,
  stores,
  showRetailStores,
}: ReelsFeedClientProps) {
  const { showToast } = useToast();
  const addItem = useCartStore((s) => s.addItem);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const upBtnRef = React.useRef<HTMLButtonElement>(null);
  const downBtnRef = React.useRef<HTMLButtonElement>(null);
  const hintRef = React.useRef<HTMLSpanElement>(null);
  const storesBtnRef = React.useRef<HTMLButtonElement>(null);

  useLiquidGlass(upBtnRef, { scale: -112, chroma: 6 });
  useLiquidGlass(downBtnRef, { scale: -112, chroma: 6 });
  useLiquidGlass(hintRef, { scale: -60, chroma: 4 });
  useLiquidGlass(storesBtnRef, { scale: -112, chroma: 6, enabled: showRetailStores });
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [muted, setMuted] = React.useState(true);
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(
    null
  );
  const [selectedSize, setSelectedSize] = React.useState<SizeCode | null>(null);
  const [storesOpen, setStoresOpen] = React.useState(false);

  const slides: FeedSlide[] = React.useMemo(() => {
    if (reels.length > 0) {
      return reels.map((reel, idx) => {
        const matched = matchProductForReel(reel, idx, products);
        return {
          id: reel.id,
          title: reel.title,
          priceLabel:
            reel.priceLabel ?? (matched ? formatINR(matched.price) : null),
          videoUrl: reel.videoUrl,
          posterUrl: matched?.images[0] ?? null,
          instagramUrl: reel.instagramUrl,
          product: matched,
        };
      });
    }

    return products.map((product) => ({
      id: product.id,
      title: product.name,
      priceLabel: `${formatINR(product.price)} · ${product.fit}`,
      videoUrl: null,
      posterUrl: product.images[0] ?? null,
      instagramUrl: null,
      product,
    }));
  }, [reels, products]);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const children = Array.from(container.children) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = children.indexOf(entry.target as HTMLElement);
            if (idx !== -1) {
              setActiveIndex(idx);
            }
          }
        }
      },
      { root: container, threshold: 0.6 }
    );

    for (const child of children) {
      observer.observe(child);
    }

    return () => observer.disconnect();
  }, [slides.length]);

  const scrollToSlide = (targetIndex: number) => {
    const container = containerRef.current;
    if (!container) {
      return;
    }
    const clamped = Math.max(0, Math.min(slides.length - 1, targetIndex));
    const target = container.children[clamped] as HTMLElement | undefined;
    target?.scrollIntoView({ behavior: "smooth" });
  };

  const handleOpenProduct = (product: Product) => {
    setSelectedProduct(product);
    const firstAvailable = product.sizes.find((s) => s.stock > 0)?.size ?? null;
    setSelectedSize(firstAvailable);
  };

  const handleAddToBag = () => {
    if (!selectedProduct || !selectedSize) {
      triggerHaptic("error");
      showToast("Select a size", "error");
      return;
    }
    triggerHaptic("success");
    addItem({
      productId: selectedProduct.id,
      slug: selectedProduct.slug,
      name: selectedProduct.name,
      image: selectedProduct.images[0] ?? "",
      price: selectedProduct.price,
      mrp: selectedProduct.mrp,
      size: selectedSize,
      color: selectedProduct.colors[0]?.name ?? "Default",
      quantity: 1,
    });
    showToast("Added to bag", "success");
    setSelectedProduct(null);
  };

  const handleShare = async (slide: FeedSlide) => {
    const url =
      typeof window !== "undefined"
        ? slide.product
          ? `${window.location.origin}/product/${slide.product.slug}`
          : window.location.href
        : "";
    try {
      await navigator.clipboard.writeText(url);
      showToast("Link copied", "success");
    } catch {
      showToast("Share link ready", "default");
    }
  };

  return (
    <div className="relative h-[calc(100dvh-4rem)] w-full overflow-hidden bg-black text-white">
      {/* Top Overlay Header */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-4 py-3 sm:px-8">
        <div className="pointer-events-auto flex items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-white">
            Reels
          </span>
          <span
            ref={hintRef}
            className="liquid-glass-dark hidden rounded-full px-3 py-1 text-[11px] text-gray-200 md:inline-flex"
          >
            Scroll to browse · Right-click for product details
          </span>
        </div>

        {showRetailStores && (
          <button
            ref={storesBtnRef}
            type="button"
            onClick={() => setStoresOpen(true)}
            className="liquid-glass-dark pointer-events-auto inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Retail Stores ({stores.length})</span>
          </button>
        )}
      </div>

      {/* Desktop Up/Down Navigation Arrows */}
      <div className="absolute right-6 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-2 md:flex">
        <button
          ref={upBtnRef}
          type="button"
          onClick={() => scrollToSlide(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Previous reel"
          className="liquid-glass-dark flex h-11 w-11 items-center justify-center rounded-full text-white disabled:opacity-30 cursor-pointer"
        >
          <ChevronUp className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          ref={downBtnRef}
          type="button"
          onClick={() => scrollToSlide(activeIndex + 1)}
          disabled={activeIndex >= slides.length - 1}
          aria-label="Next reel"
          className="liquid-glass-dark flex h-11 w-11 items-center justify-center rounded-full text-white disabled:opacity-30 cursor-pointer"
        >
          <ChevronDown className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Vertical Snap-Scroll Feed */}
      <div
        ref={containerRef}
        className="h-full w-full snap-y snap-mandatory overflow-y-scroll scroll-smooth"
      >
        {slides.map((slide, idx) => (
          <ReelSlideItem
            key={slide.id}
            slide={slide}
            isActive={idx === activeIndex}
            muted={muted}
            onToggleMute={() => setMuted((prev) => !prev)}
            onOpenProduct={handleOpenProduct}
            onShare={handleShare}
          />
        ))}
      </div>

      {/* Product Details BottomSheet (opened on Right-Click or Shop button) */}
      <BottomSheet
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        title={selectedProduct?.name ?? "Product Details"}
      >
        {selectedProduct && (
          <div className="flex flex-col gap-5 text-black">
            <div className="flex gap-4">
              <div className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden bg-gray-100">
                {selectedProduct.images[0] && (
                  <Image
                    src={selectedProduct.images[0]}
                    alt={selectedProduct.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col gap-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gray-500">
                  CIMARRO · {selectedProduct.subCategory}
                </p>
                <h3 className="text-base font-bold text-black">
                  {selectedProduct.name}
                </h3>
                <Rating value={selectedProduct.rating} />
                <PriceBlock
                  price={selectedProduct.price}
                  mrp={selectedProduct.mrp}
                  discountLabel={
                    selectedProduct.discountPercent > 0
                      ? `${selectedProduct.discountPercent}% OFF`
                      : undefined
                  }
                />
              </div>
            </div>

            <p className="text-xs leading-relaxed text-gray-600">
              {selectedProduct.description}
            </p>

            <div className="grid grid-cols-2 gap-2 border-y border-gray-200 py-3 text-xs">
              <div>
                <span className="text-gray-500">Fabric: </span>
                <span className="font-semibold text-black">
                  {selectedProduct.fabric}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Fit: </span>
                <span className="font-semibold text-black">
                  {selectedProduct.fit}
                </span>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-black">
                Select Size
              </p>
              <div className="flex flex-wrap gap-2">
                {selectedProduct.sizes.map((s) => (
                  <SizeChip
                    key={s.size}
                    label={s.size}
                    selected={selectedSize === s.size}
                    outOfStock={s.stock <= 0}
                    onSelect={() => setSelectedSize(s.size)}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleAddToBag}
                disabled={!selectedSize}
                className="flex min-h-12 flex-1 items-center justify-center bg-black px-6 text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-gray-800 disabled:bg-gray-300 cursor-pointer"
              >
                Add to Bag
              </button>
              <Link
                href={`/product/${selectedProduct.slug}`}
                onClick={() => setSelectedProduct(null)}
                className="flex min-h-12 items-center justify-center border border-black px-5 text-xs font-bold uppercase tracking-[0.14em] text-black hover:bg-gray-100"
              >
                Full Details
              </Link>
            </div>
          </div>
        )}
      </BottomSheet>

      {/* Retail Stores Drawer */}
      <BottomSheet
        open={storesOpen}
        onClose={() => setStoresOpen(false)}
        title="Cimarro Retail Stores"
        className="max-w-3xl"
      >
        <div className="max-h-[75vh] overflow-y-auto text-black">
          <StoresClient stores={stores} />
        </div>
      </BottomSheet>
    </div>
  );
}
