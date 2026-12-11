import { z } from "zod";
import { pdpConfig } from "@/config/product";
import { simulateLatency } from "./delay";

export const ReviewItemSchema = z.object({
  id: z.string(),
  productId: z.string(),
  authorName: z.string(),
  city: z.string(),
  rating: z.number().int().min(1).max(5),
  title: z.string(),
  comment: z.string(),
  photoUrl: z.string().nullable().optional(),
  helpfulCount: z.number().int().min(0),
  isVerified: z.boolean(),
  createdAt: z.string(),
});

export type ReviewItem = z.infer<typeof ReviewItemSchema>;

export interface CreateReviewInput {
  productId: string;
  authorName: string;
  city?: string;
  rating: number;
  title: string;
  comment: string;
  photoUrl?: string;
}

/**
 * Fetches reviews for a product (uses /api/reviews when Supabase is configured, falls back to sample reviews).
 */
export async function getProductReviews(productId: string): Promise<ReviewItem[]> {
  try {
    const res = await fetch(`/api/reviews?productId=${encodeURIComponent(productId)}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = (await res.json()) as { items?: ReviewItem[] };
      if (Array.isArray(data.items) && data.items.length > 0) {
        return data.items;
      }
    }
  } catch {
    // fall back to sample reviews
  }

  await simulateLatency(100, 200);
  return pdpConfig.reviews.sampleReviews.map((r) => ({
    id: r.id,
    productId,
    authorName: r.author,
    city: r.city,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    photoUrl: "photo" in r ? r.photo : null,
    helpfulCount: r.helpfulCount,
    isVerified: true,
    createdAt: r.date,
  }));
}

/**
 * Submits a new product review.
 */
export async function submitProductReview(
  input: CreateReviewInput
): Promise<ReviewItem> {
  const res = await fetch("/api/reviews", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error ?? "Failed to submit review");
  }

  const data = (await res.json()) as { item: ReviewItem };
  return data.item;
}

/**
 * Increments the helpful counter on a review.
 */
export async function markReviewHelpful(reviewId: string): Promise<void> {
  await fetch("/api/reviews", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reviewId }),
  }).catch(() => {});
}
