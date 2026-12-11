"use client";

import * as React from "react";
import Image from "next/image";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ImageGalleryProps {
  images: readonly string[];
  productName: string;
}

/**
 * Product image gallery: mobile swipeable carousel with full-screen zoom lightbox,
 * and desktop left thumbnails with hover-zoom.
 */
export function ImageGallery({ images, productName }: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const [zoomed, setZoomed] = React.useState(false);
  const [hoverOrigin, setHoverOrigin] = React.useState("50% 50%");

  const count = images.length;

  React.useEffect(() => {
    if (!lightboxOpen) {
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev + 1) % count);
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev - 1 + count) % count);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxOpen, count]);

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.x < -50 || info.velocity.x < -300) {
      setActiveIndex((prev) => (prev + 1) % count);
    } else if (info.offset.x > 50 || info.velocity.x > 300) {
      setActiveIndex((prev) => (prev - 1 + count) % count);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setHoverOrigin(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  };

  if (count === 0) {
    return null;
  }

  return (
    <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:gap-4">
      {/* Desktop Left Thumbnails */}
      <div className="hidden lg:flex lg:w-20 lg:flex-col lg:gap-2.5">
        {images.map((src, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View image ${idx + 1}`}
              aria-current={active ? "true" : undefined}
              className={cn(
                "relative aspect-[3/4] w-full overflow-hidden rounded-[2px] border bg-gray-100 cursor-pointer",
                active ? "border-black" : "border-gray-200 hover:border-gray-400"
              )}
            >
              <Image
                src={src}
                alt={`${productName} thumbnail ${idx + 1}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          );
        })}
      </div>

      {/* Main Image Carousel */}
      <div className="relative flex min-w-0 flex-1 items-center justify-center overflow-hidden rounded-[2px] border border-gray-200 bg-gray-100">
        <motion.div
          key={`${images[activeIndex]}-${activeIndex}`}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={handleDragEnd}
          onMouseMove={handleMouseMove}
          onClick={() => {
            setZoomed(false);
            setLightboxOpen(true);
          }}
          className="group relative mx-auto aspect-[3/4] w-full max-w-[390px] max-h-[58dvh] cursor-zoom-in overflow-hidden sm:max-w-[450px] sm:max-h-[64dvh] lg:max-w-[555px] lg:max-h-[calc(100dvh-9.5rem)]"
        >
          <Image
            src={images[activeIndex]}
            alt={`${productName} view ${activeIndex + 1}`}
            fill
            priority={activeIndex === 0}
            sizes="(max-width: 1024px) 100vw, 45vw"
            style={{ transformOrigin: hoverOrigin }}
            className="object-cover object-top transition-transform duration-300 lg:group-hover:scale-125"
          />
        </motion.div>

        {/* Counter Badge (1/3) */}
        <span className="pointer-events-none absolute bottom-3 right-3 rounded-[2px] bg-black/75 px-2 py-0.5 text-[11px] font-semibold text-white">
          {activeIndex + 1}/{count}
        </span>

        {/* Dot Indicators (mobile) */}
        {count > 1 && (
          <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-1.5 lg:hidden">
            {images.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "h-1.5 rounded-full transition-all cursor-pointer",
                  idx === activeIndex ? "w-5 bg-accent" : "w-1.5 bg-white/70"
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* Full-Screen Pinch/Toggle Zoom Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${productName} gallery`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col bg-black text-white"
          >
            <div className="flex h-16 items-center justify-between px-4">
              <span className="text-xs font-semibold uppercase tracking-wider">
                {activeIndex + 1} / {count}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  aria-label={zoomed ? "Zoom out" : "Zoom in"}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-[2px] hover:bg-white/10 cursor-pointer"
                >
                  {zoomed ? (
                    <ZoomOut className="h-5 w-5" />
                  ) : (
                    <ZoomIn className="h-5 w-5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close gallery"
                  className="inline-flex h-12 w-12 items-center justify-center rounded-[2px] hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="relative flex flex-1 items-center justify-center overflow-auto touch-pinch-zoom">
              <div
                onClick={() => setZoomed((z) => !z)}
                className={cn(
                  "relative h-full w-full max-w-2xl transition-transform duration-200 cursor-pointer",
                  zoomed ? "scale-150" : "scale-100"
                )}
              >
                <Image
                  src={images[activeIndex]}
                  alt={`${productName} full view ${activeIndex + 1}`}
                  fill
                  sizes="100vw"
                  className="object-contain"
                />
              </div>

              {count > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setActiveIndex((prev) => (prev - 1 + count) % count)
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black cursor-pointer"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % count)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black cursor-pointer"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
