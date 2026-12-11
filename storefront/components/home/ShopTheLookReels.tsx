"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Clapperboard, Volume2, VolumeX } from "lucide-react";
import { homeConfig } from "@/config/home";
import { cn } from "@/lib/utils";

export interface ReelItem {
  id: string;
  title: string;
  priceLabel: string | null;
  videoUrl: string;
  instagramUrl: string | null;
}

function ReelCard({
  reel,
  isSectionVisible,
}: {
  reel: ReelItem;
  isSectionVisible: boolean;
}) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = React.useState(true);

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
    if (!video) {
      return;
    }
    video.muted = !muted;
    setMuted(!muted);
  };

  const inner = (
    <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-black shadow-elevated">
      <video
        ref={videoRef}
        src={reel.videoUrl}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        className="h-full w-full object-cover"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"
      />

      <div className="pointer-events-none absolute inset-x-4 bottom-4 pr-10 text-white">
        <p className="truncate text-sm font-bold">{reel.title}</p>
        {reel.priceLabel && (
          <p className="text-xs font-medium text-gray-200">{reel.priceLabel}</p>
        )}
      </div>

      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? "Unmute video" : "Mute video"}
        className="absolute bottom-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black cursor-pointer"
      >
        {muted ? (
          <VolumeX className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Volume2 className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );

  if (reel.instagramUrl) {
    return (
      <a
        href={reel.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block w-[70vw] shrink-0 snap-center sm:w-[240px] lg:w-[250px] cursor-pointer"
      >
        {inner}
      </a>
    );
  }

  return (
    <div className="w-[70vw] shrink-0 snap-center sm:w-[240px] lg:w-[250px] cursor-default">
      {inner}
    </div>
  );
}

/**
 * "Shop the look" vertical video reel carousel that autoplays muted when visible in viewport.
 */
export function ShopTheLookReels() {
  const sectionRef = React.useRef<HTMLElement>(null);
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const [reels, setReels] = React.useState<ReelItem[]>([]);
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    void fetch("/api/admin/reels", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { items?: ReelItem[] }) => {
        if (!cancelled && Array.isArray(data.items)) {
          setReels(data.items);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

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
  }, [reels.length]);

  const scrollByCard = (dir: -1 | 1) => {
    scrollerRef.current?.scrollBy({ left: dir * 270, behavior: "smooth" });
  };

  return (
    <section ref={sectionRef} className="py-10 md:py-14 bg-white">
      <div className="container relative flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-black md:text-3xl">
            {homeConfig.reelsSection.title}
          </h2>
          <Link
            href="/stores"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-black underline underline-offset-4 hover:text-accent"
          >
            <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Watch Fullscreen Reels</span>
          </Link>
        </div>

        {reels.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-gray-200 bg-gray-50 px-6 py-12 text-center">
            <Clapperboard className="h-8 w-8 text-black" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-bold uppercase tracking-wider text-black">
                Shop the Look Video Reels
              </p>
              <p className="max-w-md text-xs text-gray-600">
                Upload lookbook videos in the Admin Studio or open the Reels feed to browse shoppable menswear videos.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/stores"
                className="inline-flex min-h-11 items-center justify-center bg-black px-5 text-xs font-bold uppercase tracking-[0.14em] text-white hover:bg-gray-800"
              >
                Open Reels Feed
              </Link>
              <Link
                href="/admin"
                className="inline-flex min-h-11 items-center justify-center border border-black px-5 text-xs font-bold uppercase tracking-[0.14em] text-black hover:bg-gray-100"
              >
                Upload Video in Studio
              </Link>
            </div>
          </div>
        ) : (
          <div className="relative">
          <button
            type="button"
            aria-label="Previous reel"
            onClick={() => scrollByCard(-1)}
            className={cn(
              "absolute left-1 top-1/2 z-10 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white/90 text-black shadow-subtle hover:bg-white cursor-pointer"
            )}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <div
            ref={scrollerRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-8 pb-2 md:justify-center"
          >
            {reels.map((reel) => (
              <ReelCard
                key={reel.id}
                reel={reel}
                isSectionVisible={isVisible}
              />
            ))}
          </div>

          <button
            type="button"
            aria-label="Next reel"
            onClick={() => scrollByCard(1)}
            className="absolute right-1 top-1/2 z-10 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white/90 text-black shadow-subtle hover:bg-white cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
          </div>
        )}
      </div>
    </section>
  );
}
