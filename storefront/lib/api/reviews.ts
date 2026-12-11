import { z } from "zod";

export const ReviewItemSchema = z.object({
  id: z.string(),
  productId: z.string(),
  authorName: z.string(),
  city: z.string(),
  rating: z.number().int().min(1).max(5),
  title: z.string(),
  comment: z.string(),
  photoUrl: z.string().nullable().optional(),
  videoUrl: z.string().nullable().optional(),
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
  videoUrl?: string;
}

/**
 * Fetches reviews for a product from /api/reviews (Supabase).
 */
export async function getProductReviews(
  productId: string
): Promise<ReviewItem[]> {
  try {
    const res = await fetch(
      `/api/reviews?productId=${encodeURIComponent(productId)}`,
      { cache: "no-store" }
    );
    if (res.ok) {
      const data = (await res.json()) as { items?: ReviewItem[] };
      return Array.isArray(data.items) ? data.items : [];
    }
  } catch {
    // return empty list on network error
  }
  return [];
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
