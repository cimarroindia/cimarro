import { z } from "zod";
import { SizeCodeSchema } from "./product";

export const CartItemSchema = z.object({
  productId: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  price: z.number().int().positive(),
  mrp: z.number().int().positive(),
  image: z.string().url(),
  size: SizeCodeSchema,
  color: z.string().min(1),
  quantity: z.number().int().min(1).max(10),
});
export type CartItem = z.infer<typeof CartItemSchema>;

export const WishlistSchema = z.object({
  productIds: z.array(z.string().min(1)),
  updatedAt: z.string(),
});
export type Wishlist = z.infer<typeof WishlistSchema>;
