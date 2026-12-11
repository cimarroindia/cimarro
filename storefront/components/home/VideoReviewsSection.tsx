"use client";

import * as React from "react";
import { BadgeCheck, ChevronLeft, ChevronRight, Pause, Play, Star } from "lucide-react";
import { homeConfig } from "@/config/home";
import type { ReviewItem } from "@/lib/api/reviews";
import { useLiquidGlass } from "@/lib/hooks";

function VideoReviewCard({ review }: { review: ReviewItem }) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = React.useState(false);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    if (video.paused) {
      void video.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  return (
    <article className="w-[72vw] shrink-0 snap-center overflow-hidden rounded-lg border border-gray-200 bg-white shadow-subtle sm:w-[270px]">
      <div
        onClick={togglePlay}
        className="relative aspect-[3/4] w-full bg-black cursor-pointer"
      >
        <video
          ref={videoRef}
          src={review.videoUrl ?? ""}
          playsInline
          loop
          preload="metadata"
          onEnded={() => setPlaying(false)}
          className="h-full w-full object-cover"
        />
        <button
          type="button"
          aria-label={playing ? "Pause review video" : "Play review video"}
          className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 cursor-pointer"
        >
          {playing ? (
            <Pause className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Play className="h-5 w-5 ml-0.5" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="flex flex-col items-center gap-2 p-4 text-center">
        <p className="line-clamp-2 text-sm text-gray-800">{review.comment}</p>

        <div className="flex items-center gap-1 text-emerald-700">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Star
              key={idx}
              className={
                idx < review.rating
                  ? "h-4 w-4 fill-emerald-700"
                  : "h-4 w-4 text-gray-300"
              }
              aria-hidden="true"
            />
          ))}
        </div>

        <div className="flex items-center gap-1 text-xs font-bold text-black">
          <span>{review.authorName}</span>
          {review.isVerified && (
            <BadgeCheck className="h-4 w-4 fill-black text-white" aria-hidden="true" />
          )}
        </div>

        <p className="text-[11px] text-gray-500">{review.title}</p>
      </div>
    </article>
  );
}

/**
 * "Let customers speak for us" homepage carousel displaying customer video reviews.
 */
export function VideoReviewsSection() {
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const prevBtnRef = React.useRef<HTMLButtonElement>(null);
  const nextBtnRef = React.useRef<HTMLButtonElement>(null);
  const [reviews, setReviews] = React.useState<ReviewItem[]>([]);

  useLiquidGlass(prevBtnRef, { scale: -112, chroma: 6, enabled: reviews.length > 0 });
  useLiquidGlass(nextBtnRef, { scale: -112, chroma: 6, enabled: reviews.length > 0 });

  React.useEffect(() => {
    let cancelled = false;
    void fetch("/api/reviews?videoOnly=1", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { items?: ReviewItem[] }) => {
        if (!cancelled && Array.isArray(data.items)) {
          setReviews(data.items.filter((item) => Boolean(item.videoUrl)));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (reviews.length === 0) {
    return null;
  }

  const scrollByCard = (dir: -1 | 1) => {
    scrollerRef.current?.scrollBy({ left: dir * 290, behavior: "smooth" });
  };

  return (
    <section className="border-t border-gray-200 bg-white py-10 md:py-14">
      <div className="container flex flex-col gap-6">
        <div className="flex flex-col items-center gap-1.5 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-black md:text-3xl">
            {homeConfig.videoReviewsSection.title}
          </h2>
          <div className="flex items-center gap-1 text-xs font-semibold text-gray-800">
            <div className="flex items-center gap-0.5 text-black">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star key={idx} className="h-3.5 w-3.5 fill-black" aria-hidden="true" />
              ))}
            </div>
            <span>{homeConfig.videoReviewsSection.ratingSummary} ★</span>
          </div>
        </div>

        <div className="relative">
          <button
            ref={prevBtnRef}
            type="button"
            aria-label="Previous video review"
            onClick={() => scrollByCard(-1)}
            className="liquid-glass absolute left-0 top-1/2 z-10 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full text-black cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <div
            ref={scrollerRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-10 pb-2 md:justify-center"
          >
            {reviews.map((rev) => (
              <VideoReviewCard key={rev.id} review={rev} />
            ))}
          </div>

          <button
            ref={nextBtnRef}
            type="button"
            aria-label="Next video review"
            onClick={() => scrollByCard(1)}
            className="liquid-glass absolute right-0 top-1/2 z-10 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full text-black cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
