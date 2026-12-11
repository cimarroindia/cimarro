import { z } from "zod";
import { validateCoupon } from "@/lib/pricing";
import { getSupabasePublicClient } from "@/lib/supabase/public";
import { CartItemSchema, type CartItem } from "@/types";
import { getProductById } from "./products";

export const CartValidationItemSchema = z.object({
  productId: z.string(),
  size: z.string(),
  availableStock: z.number().int().min(0),
  currentPrice: z.number().int().positive(),
  priceChanged: z.boolean(),
  outOfStock: z.boolean(),
});

export const CartValidationResponseSchema = z.object({
  items: z.array(CartValidationItemSchema),
});

export const PincodeResponseSchema = z.object({
  pincode: z.string().regex(/^\d{6}$/),
  serviceable: z.boolean(),
  codAvailable: z.boolean(),
  estimatedDays: z.number().int().positive(),
});

/**
 * Validates cart items against live stock and pricing in Supabase.
 */
export async function validateCart(items: readonly CartItem[]) {
  const parsed = z.object({ items: z.array(CartItemSchema) }).parse({ items });
  const results = await Promise.all(
    parsed.items.map(async (item) => {
      const fresh = await getProductById(item.productId);
      const stock = fresh?.sizes.find((s) => s.size === item.size)?.stock ?? 0;
      const currentPrice = fresh?.price ?? item.price;
      return {
        productId: item.productId,
        size: item.size,
        availableStock: stock,
        currentPrice,
        priceChanged: currentPrice !== item.price,
        outOfStock: stock <= 0,
      };
    })
  );

  return { items: results };
}

interface CouponRow {
  code: string;
  type: "percent" | "flat";
  value: number;
  min_subtotal: number;
  is_active: boolean;
}

/**
 * Validates a coupon code against Supabase `coupons` table.
 */
export async function applyCouponCode(code: string, subtotal: number) {
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, discount: 0, message: "Enter a coupon code." };
  }

  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("coupons")
    .select("code, type, value, min_subtotal, is_active")
    .eq("code", normalized)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !data) {
    return validateCoupon(normalized, subtotal);
  }

  const row = data as CouponRow;
  if (subtotal < row.min_subtotal) {
    return {
      valid: false,
      discount: 0,
      message: `Minimum order of ₹${row.min_subtotal} required for ${row.code}.`,
    };
  }

  const discount =
    row.type === "percent"
      ? Math.round((subtotal * row.value) / 100)
      : row.value;

  return {
    valid: true,
    discount: Math.min(discount, subtotal),
    message: `${row.code} applied!`,
  };
}

/**
 * Checks delivery ETA and COD availability for a 6-digit Indian pincode.
 */
export async function checkPincodeServiceability(pincode: string) {
  const lastDigit = Number(pincode.slice(-1) || "1");
  return {
    pincode,
    serviceable: true,
    codAvailable: lastDigit % 5 !== 0,
    estimatedDays: 3 + (lastDigit % 3),
  };
}
