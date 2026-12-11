"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Play, Volume2, VolumeX } from "lucide-react";
import { homeConfig } from "@/config/home";
import { formatINR } from "@/lib/format";
import { useLiquidGlass } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";
import { SectionHeader } from "@/components/shared/SectionHeader";

export interface ReelItem {
  id: string;
  title: string;
  priceLabel: string | null;
  videoUrl: string;
  instagramUrl: string | null;
}

export interface ShopTheLookReelsProps {
  initialReels?: ReelItem[];
  fallbackProducts?: readonly Product[];
}

interface LookCardData {
  id: string;
  title: string;
  priceLabel: string | null;
  videoUrl: string | null;
  posterUrl: string | null;
  href: string | null;
  external: boolean;
}

function ReelCard({
  card,
  isSectionVisible,
}: {
  card: LookCardData;
  isSectionVisible: boolean;
}) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const muteBtnRef = React.useRef<HTMLButtonElement>(null);
  const [muted, setMuted] = React.useState(true);

  useLiquidGlass(muteBtnRef, { scale: -112, chroma: 6 });

  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    if (isSectionVisible) {
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isSectionVisible]);

  const toggleMute = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const video = videoRef.current;
    if (video) {
      video.muted = !muted;
    }
    setMuted(!muted);
  };

  const inner = (
    <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[2px] bg-black shadow-elevated">
      {card.videoUrl ? (
        <video
          ref={videoRef}
          src={card.videoUrl}
          muted={muted}
          loop
          playsInline
          preload="metadata"
          className="h-full w-full object-cover"
        />
      ) : card.posterUrl ? (
        <Image
          src={card.posterUrl}
          alt={card.title}
          fill
          sizes="(max-width: 640px) 70vw, 250px"
          className="object-cover"
        />
      ) : null}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"
      />

      {!card.videoUrl && (
        <span
          aria-hidden="true"
          className="liquid-glass pointer-events-none absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[2px] text-black"
        >
          <Play className="ml-0.5 h-5 w-5 fill-black" />
        </span>
      )}

      <div className="pointer-events-none absolute inset-x-4 bottom-4 pr-10 text-white">
        <p className="truncate text-sm font-bold">{card.title}</p>
        {card.priceLabel && (
          <p className="text-xs font-medium text-gray-200">{card.priceLabel}</p>
        )}
      </div>

      <button
        ref={muteBtnRef}
        type="button"
        onClick={toggleMute}
        aria-label={muted ? "Unmute video" : "Mute video"}
        className="liquid-glass-dark absolute bottom-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-[2px] text-white cursor-pointer"
      >
        {muted ? (
          <VolumeX className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Volume2 className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );

  const cardClass =
    "block w-[70vw] shrink-0 snap-start sm:w-[31%] md:w-[23.5%] lg:w-[calc((100%-5rem)/6)]";

  if (card.href && card.external) {
    return (
      <a
        href={card.href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(cardClass, "cursor-pointer")}
      >
        {inner}
      </a>
    );
  }

  if (card.href) {
    return (
      <Link href={card.href} className={cn(cardClass, "cursor-pointer")}>
        {inner}
      </Link>
    );
  }

  return <div className={cn(cardClass, "cursor-default")}>{inner}</div>;
}

/**
 * "Shop the look" vertical video reel carousel on the homepage.
 */
export function ShopTheLookReels({
  initialReels = [],
  fallbackProducts = [],
}: ShopTheLookReelsProps) {
  const sectionRef = React.useRef<HTMLElement>(null);
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const prevBtnRef = React.useRef<HTMLButtonElement>(null);
  const nextBtnRef = React.useRef<HTMLButtonElement>(null);
  const [reels, setReels] = React.useState<ReelItem[]>(initialReels);
  const [isVisible, setIsVisible] = React.useState(false);

  useLiquidGlass(prevBtnRef, { scale: -112, chroma: 6 });
  useLiquidGlass(nextBtnRef, { scale: -112, chroma: 6 });

  React.useEffect(() => {
    if (initialReels.length > 0) {
      return;
    }
    let cancelled = false;
    void fetch("/api/admin/reels", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { items?: ReelItem[] }) => {
        if (!cancelled && Array.isArray(data.items) && data.items.length > 0) {
          setReels(data.items);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [initialReels.length]);

  const cards: LookCardData[] = React.useMemo(() => {
    if (reels.length > 0) {
      return reels.map((r) => ({
        id: r.id,
        title: r.title,
        priceLabel: r.priceLabel,
        videoUrl: r.videoUrl,
        posterUrl: null,
        href: r.instagramUrl,
        external: Boolean(r.instagramUrl),
      }));
    }

    return fallbackProducts.slice(0, 6).map((p) => ({
      id: p.id,
      title: p.name,
      priceLabel: formatINR(p.price),
      videoUrl: null,
      posterUrl: p.images[0] ?? null,
      href: "/stores",
      external: false,
    }));
  }, [reels, fallbackProducts]);

  React.useEffect(() => {
    const node = sectionRef.current;
    if (!node) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.25 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [cards.length]);

  if (cards.length === 0) {
    return null;
  }

  const scrollByCard = (dir: -1 | 1) => {
    scrollerRef.current?.scrollBy({ left: dir * 270, behavior: "smooth" });
  };

  return (
    <section ref={sectionRef} className="border-t border-gray-200 py-10 md:py-14 bg-white">
      <div className="container relative flex flex-col gap-6">
        <div className="flex items-end justify-between gap-4">
          <SectionHeader
            eyebrow="VIDEO EDIT"
            title={homeConfig.reelsSection.title}
          />
          <Link
            href="/stores"
            className="inline-flex min-h-12 items-center border-b border-black text-xs font-semibold uppercase tracking-wider text-black hover:border-accent hover:text-accent"
          >
            Watch Reels
          </Link>
        </div>

        <div className="relative">
          <button
            ref={prevBtnRef}
            type="button"
            aria-label="Previous reel"
            onClick={() => scrollByCard(-1)}
            className="liquid-glass absolute left-2 top-1/2 z-10 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-[2px] text-black cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <div
            ref={scrollerRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
          >
            {cards.map((card) => (
              <ReelCard
                key={card.id}
                card={card}
                isSectionVisible={isVisible}
              />
            ))}
          </div>

          <button
            ref={nextBtnRef}
            type="button"
            aria-label="Next reel"
            onClick={() => scrollByCard(1)}
            className="liquid-glass absolute right-2 top-1/2 z-10 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-[2px] text-black cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
