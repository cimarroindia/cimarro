"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLiquidGlass } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import type { Banner } from "@/types";

export interface HeroCarouselProps {
  banners: readonly Banner[];
}

/**
 * Hero carousel: full-bleed 80vh on mobile, centered editorial container with arrows on desktop.
 */
export function HeroCarousel({ banners }: HeroCarouselProps) {
  const [index, setIndex] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const prevBtnRef = React.useRef<HTMLButtonElement>(null);
  const nextBtnRef = React.useRef<HTMLButtonElement>(null);

  useLiquidGlass(prevBtnRef, { scale: -112, chroma: 6 });
  useLiquidGlass(nextBtnRef, { scale: -112, chroma: 6 });

  const count = banners.length;

  React.useEffect(() => {
    if (count <= 1 || isPaused) {
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [count, isPaused]);

  if (count === 0) {
    return null;
  }

  const current = banners[index];

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    setIsPaused(false);
    if (info.offset.x < -50 || info.velocity.x < -300) {
      setIndex((prev) => (prev + 1) % count);
    } else if (info.offset.x > 50 || info.velocity.x > 300) {
      setIndex((prev) => (prev - 1 + count) % count);
    }
  };

  return (
    <div className="w-full bg-white">
      <section
        aria-roledescription="carousel"
        aria-label="Featured collections"
        onPointerDown={() => setIsPaused(true)}
        onPointerUp={() => setIsPaused(false)}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            setIndex((prev) => (prev + 1) % count);
          } else if (e.key === "ArrowLeft") {
            setIndex((prev) => (prev - 1 + count) % count);
          }
        }}
        className="relative h-[78vh] min-h-[520px] max-h-[820px] w-full overflow-hidden bg-gray-900 select-none lg:h-[74vh] lg:min-h-[560px]"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0.4, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.4 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={handleDragEnd}
            className="relative h-full w-full cursor-grab active:cursor-grabbing"
          >
            <Link href={current.ctaHref} className="relative block h-full w-full">
              <Image
                src={current.image}
                alt={current.title}
                fill
                priority={index === 0}
                sizes="100vw"
                className="object-cover"
              />

              {/* Gradient Scrim */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/30"
              />

              {/* Top-Right Eyebrow Tag */}
              {current.eyebrow && (
                <span className="liquid-glass-dark absolute right-4 top-4 rounded-[2px] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white md:right-8 md:top-8">
                  {current.eyebrow}
                </span>
              )}

              {/* Bottom-Left Headline & CTA */}
              <div className="container absolute inset-x-0 bottom-12 flex flex-col items-start gap-2 text-white md:bottom-14 md:px-10">
                <h1 className="max-w-xl text-3xl font-bold uppercase tracking-tight leading-[1.08] md:text-5xl">
                  {current.title}
                </h1>
                <p className="max-w-md text-sm text-gray-200 md:text-base">
                  {current.subtitle}
                </p>
                <span className="mt-2 inline-flex items-center border-b-2 border-accent pb-1 text-xs font-bold uppercase tracking-widest text-white">
                  {current.ctaLabel}
                </span>
              </div>
            </Link>
          </motion.div>
        </AnimatePresence>

        {/* Desktop Prev / Next Arrows */}
        {count > 1 && (
          <>
            <button
              ref={prevBtnRef}
              type="button"
              aria-label="Previous slide"
              onClick={() => setIndex((prev) => (prev - 1 + count) % count)}
              className="liquid-glass hidden lg:inline-flex absolute left-3 top-1/2 -translate-y-1/2 z-10 h-10 w-10 items-center justify-center rounded-full text-black hover:brightness-95 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              ref={nextBtnRef}
              type="button"
              aria-label="Next slide"
              onClick={() => setIndex((prev) => (prev + 1) % count)}
              className="liquid-glass hidden lg:inline-flex absolute right-3 top-1/2 -translate-y-1/2 z-10 h-10 w-10 items-center justify-center rounded-full text-black hover:brightness-95 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Dot Indicators */}
        {count > 1 && (
          <div className="absolute inset-x-0 bottom-4 z-10 flex items-center justify-center gap-2">
            {banners.map((banner, i) => {
              const active = i === index;
              return (
                <button
                  key={banner.id}
                  type="button"
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={active ? "true" : undefined}
                  onClick={() => setIndex(i)}
                  className={cn(
                    "h-2 rounded-full transition-all cursor-pointer",
                    active ? "w-6 bg-accent" : "w-2 bg-white/60 hover:bg-white"
                  )}
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
