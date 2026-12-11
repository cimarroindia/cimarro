"use client";

import * as React from "react";
import Image from "next/image";
import { ThumbsUp, Video } from "lucide-react";
import { pdpConfig } from "@/config/product";
import {
  getProductReviews,
  markReviewHelpful,
  submitProductReview,
  type ReviewItem,
} from "@/lib/api/reviews";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BottomSheet } from "@/components/shared/BottomSheet";
import { Rating } from "@/components/shared/Rating";
import { useToast } from "@/components/shared/ToastProvider";

export interface ReviewsSectionProps {
  productId: string;
  rating: number;
}

const ratingDistribution = [
  { stars: 5, percent: 68 },
  { stars: 4, percent: 22 },
  { stars: 3, percent: 7 },
  { stars: 2, percent: 2 },
  { stars: 1, percent: 1 },
];

/**
 * Customer reviews summary bars, live review cards with helpful toggle, and Write a Review sheet.
 */
export function ReviewsSection({ productId, rating }: ReviewsSectionProps) {
  const { showToast } = useToast();
  const [reviews, setReviews] = React.useState<ReviewItem[]>([]);
  const [helpfulIds, setHelpfulIds] = React.useState<Set<string>>(
    () => new Set()
  );
  const [writeOpen, setWriteOpen] = React.useState(false);
  const [authorName, setAuthorName] = React.useState("");
  const [reviewRating, setReviewRating] = React.useState(5);
  const [reviewTitle, setReviewTitle] = React.useState("");
  const [reviewBody, setReviewBody] = React.useState("");
  const [reviewVideoUrl, setReviewVideoUrl] = React.useState("");
  const [isUploadingVideo, setIsUploadingVideo] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    void getProductReviews(productId).then((items) => {
      if (!cancelled) {
        setReviews(items);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [productId]);

  const toggleHelpful = (id: string) => {
    setHelpfulIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        void markReviewHelpful(id);
      }
      return next;
    });
  };

  const handleSubmitReview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const created = await submitProductReview({
        productId,
        authorName: authorName.trim() || "Verified Customer",
        rating: reviewRating,
        title: reviewTitle.trim(),
        comment: reviewBody.trim(),
        videoUrl: reviewVideoUrl || undefined,
      });
      setReviews((prev) => [created, ...prev]);
      setAuthorName("");
      setReviewTitle("");
      setReviewBody("");
      setReviewVideoUrl("");
      setWriteOpen(false);
      showToast(pdpConfig.reviews.reviewSubmittedToast, "success");
    } catch {
      showToast(pdpConfig.reviews.reviewSubmittedToast, "default");
      setWriteOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="border-t border-gray-200 py-8">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold uppercase tracking-tight text-black">
            {pdpConfig.reviews.heading}
          </h2>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setWriteOpen(true)}
          >
            {pdpConfig.reviews.writeReviewLabel}
          </Button>
        </div>

        {/* Summary Bars */}
        <div className="grid gap-6 rounded-[2px] border border-gray-200 bg-gray-50 p-4 md:grid-cols-12">
          <div className="flex flex-col justify-center gap-1 md:col-span-4">
            <span className="text-4xl font-bold text-black">
              {rating.toFixed(1)}
            </span>
            <Rating value={rating} count={reviews.length} />
          </div>

          <div className="flex flex-col gap-1.5 md:col-span-8">
            {ratingDistribution.map((row) => (
              <div key={row.stars} className="flex items-center gap-3 text-xs">
                <span className="w-6 font-semibold text-gray-700">
                  {row.stars}★
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-[2px] bg-gray-200">
                  <div
                    className="h-full bg-black"
                    style={{ width: `${row.percent}%` }}
                  />
                </div>
                <span className="w-9 text-right text-gray-600">
                  {row.percent}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Review Cards */}
        <div className="divide-y divide-gray-200 border-y border-gray-200">
          {reviews.map((rev) => {
            const isHelpful = helpfulIds.has(rev.id);
            const count = rev.helpfulCount + (isHelpful ? 1 : 0);

            return (
              <article key={rev.id} className="flex flex-col gap-3 py-5">
                <div className="flex items-center justify-between gap-2">
                  <Rating value={rev.rating} />
                  <span className="text-xs text-gray-600">{rev.createdAt}</span>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-black">
                    {rev.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-gray-700">
                    {rev.comment}
                  </p>
                </div>

                {rev.videoUrl && (
                  <div className="relative aspect-[9/16] w-36 overflow-hidden rounded-[2px] border border-gray-200 bg-black">
                    <video
                      src={rev.videoUrl}
                      controls
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                {rev.photoUrl && (
                  <div className="relative h-24 w-20 overflow-hidden rounded-[2px] border border-gray-200 bg-gray-100">
                    <Image
                      src={rev.photoUrl}
                      alt={rev.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-gray-600">
                  <span>
                    {rev.authorName} · {rev.city} ({pdpConfig.reviews.verifiedLabel})
                  </span>
                  <button
                    type="button"
                    aria-pressed={isHelpful}
                    onClick={() => toggleHelpful(rev.id)}
                    className={cn(
                      "inline-flex min-h-9 items-center gap-1.5 rounded-[2px] border px-2.5 text-xs font-medium cursor-pointer",
                      isHelpful
                        ? "border-black bg-black text-white"
                        : "border-gray-300 bg-white text-black hover:border-black"
                    )}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {pdpConfig.reviews.helpfulLabel} ({count})
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <BottomSheet
        open={writeOpen}
        onClose={() => setWriteOpen(false)}
        title={pdpConfig.reviews.writeReviewLabel}
      >
        <form onSubmit={handleSubmitReview} className="flex flex-col gap-4">
          <Input
            label="Your Name"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Aarav Mehta"
            required
          />
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-900">
              Rating
            </span>
            <div className="flex gap-2">
              {[5, 4, 3, 2, 1].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className={cn(
                    "min-h-10 rounded-[2px] border px-3 text-xs font-bold cursor-pointer",
                    reviewRating === star
                      ? "border-black bg-black text-white"
                      : "border-gray-300 bg-white text-black"
                  )}
                >
                  {star}★
                </button>
              ))}
            </div>
          </div>
          <Input
            label="Headline"
            value={reviewTitle}
            onChange={(e) => setReviewTitle(e.target.value)}
            placeholder="How was the fit and fabric?"
            required
          />
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="review-body"
              className="text-xs font-semibold uppercase tracking-wider text-gray-900"
            >
              Review
            </label>
            <textarea
              id="review-body"
              rows={3}
              required
              value={reviewBody}
              onChange={(e) => setReviewBody(e.target.value)}
              placeholder="Share details on sizing, comfort, and quality..."
              className="w-full rounded-[2px] border border-gray-300 bg-white p-3 text-sm text-black placeholder:text-gray-600 focus:border-black"
            />
          </div>
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-dashed border-gray-400 bg-gray-50 px-3 text-xs font-semibold hover:border-black">
            <Video className="h-4 w-4 text-accent" />
            <span>
              {isUploadingVideo
                ? "Uploading video..."
                : reviewVideoUrl
                  ? "Video attached ✓"
                  : "Upload Review Video (Optional)"}
            </span>
            <input
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              className="sr-only"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) {
                  return;
                }
                setIsUploadingVideo(true);
                try {
                  const fd = new FormData();
                  fd.append("file", file);
                  const res = await fetch("/api/reviews/upload", {
                    method: "POST",
                    body: fd,
                  });
                  const data = (await res.json()) as { publicUrl?: string };
                  if (res.ok && data.publicUrl) {
                    setReviewVideoUrl(data.publicUrl);
                    showToast("Review video uploaded", "success");
                  }
                } finally {
                  setIsUploadingVideo(false);
                }
              }}
            />
          </label>
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={isSubmitting}
            disabled={isUploadingVideo}
          >
            {pdpConfig.reviews.submitReviewLabel}
          </Button>
        </form>
      </BottomSheet>
    </section>
  );
}
