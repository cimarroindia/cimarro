import { z } from "zod";
import { validateCoupon } from "@/lib/pricing";
import { CartItemSchema, type CartItem } from "@/types";
import { apiRequest, USE_MOCK_API } from "./client";
import { simulateLatency } from "./delay";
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
 * Validates cart items against live stock and pricing.
 */
export async function validateCart(items: readonly CartItem[]) {
  if (!USE_MOCK_API) {
    return apiRequest("/cart/validate", {
      method: "POST",
      body: { items },
      requestSchema: z.object({ items: z.array(CartItemSchema) }),
      responseSchema: CartValidationResponseSchema,
    });
  }

  await simulateLatency(150, 300);
  const results = await Promise.all(
    items.map(async (item) => {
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

/**
 * Validates a coupon code via API or mock pricing rules.
 */
export async function applyCouponCode(code: string, subtotal: number) {
  if (!USE_MOCK_API) {
    return apiRequest("/coupons/validate", {
      method: "POST",
      body: { code, subtotal },
    });
  }
  await simulateLatency(150, 250);
  return validateCoupon(code, subtotal);
}

/**
 * Checks delivery ETA and COD availability for a 6-digit Indian pincode.
 */
export async function checkPincodeServiceability(pincode: string) {
  if (!USE_MOCK_API) {
    return apiRequest(`/delivery/pincode/${pincode}`, {
      responseSchema: PincodeResponseSchema,
    });
  }

  await simulateLatency(150, 250);
  const lastDigit = Number(pincode.slice(-1) || "1");
  return {
    pincode,
    serviceable: true,
    codAvailable: lastDigit % 5 !== 0,
    estimatedDays: 3 + (lastDigit % 3),
  };
}
