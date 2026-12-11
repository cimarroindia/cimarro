import type { CartItem } from "@/types";

export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_FEE = 99;

export interface CouponRule {
  code: string;
  title: string;
  description: string;
  minSubtotal: number;
  type: "percent" | "flat";
  value: number;
}

export const AVAILABLE_COUPONS: readonly CouponRule[] = [
  {
    code: "WELCOME10",
    title: "10% Off",
    description: "Get 10% off your entire bag.",
    minSubtotal: 0,
    type: "percent",
    value: 10,
  },
  {
    code: "FLAT200",
    title: "Flat ₹200 Off",
    description: "Save ₹200 on orders of ₹999 or more.",
    minSubtotal: 999,
    type: "flat",
    value: 200,
  },
];

export interface CouponValidationResult {
  valid: boolean;
  code: string;
  discount: number;
  error?: string;
}

export interface BagPricingSummary {
  mrpTotal: number;
  sellingSubtotal: number;
  productDiscount: number;
  couponDiscount: number;
  appliedCoupon: string | null;
  deliveryFee: number;
  freeDeliveryRemaining: number;
  freeDeliveryProgress: number;
  totalPayable: number;
  totalSavings: number;
  gstIncluded: number;
}

/**
 * Validates a coupon code against the current selling subtotal.
 */
export function validateCoupon(
  rawCode: string,
  sellingSubtotal: number
): CouponValidationResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return {
      valid: false,
      code: "",
      discount: 0,
      error: "Enter a coupon code.",
    };
  }

  const rule = AVAILABLE_COUPONS.find((c) => c.code === code);
  if (!rule) {
    return {
      valid: false,
      code,
      discount: 0,
      error: "Invalid coupon code.",
    };
  }

  if (sellingSubtotal < rule.minSubtotal) {
    return {
      valid: false,
      code,
      discount: 0,
      error: `Minimum order of ₹${rule.minSubtotal} required for ${code}.`,
    };
  }

  const discount =
    rule.type === "percent"
      ? Math.round((sellingSubtotal * rule.value) / 100)
      : Math.min(sellingSubtotal, rule.value);

  return {
    valid: true,
    code: rule.code,
    discount,
  };
}

/**
 * Computes all bag totals, discounts, delivery fees, and savings in INR.
 */
export function calculateBagPricing(
  items: readonly Pick<CartItem, "price" | "mrp" | "quantity">[],
  couponCode?: string | null
): BagPricingSummary {
  const mrpTotal = items.reduce(
    (sum, item) => sum + Math.round(item.mrp) * item.quantity,
    0
  );
  const sellingSubtotal = items.reduce(
    (sum, item) => sum + Math.round(item.price) * item.quantity,
    0
  );
  const productDiscount = Math.max(0, mrpTotal - sellingSubtotal);

  let couponDiscount = 0;
  let appliedCoupon: string | null = null;

  if (couponCode && sellingSubtotal > 0) {
    const check = validateCoupon(couponCode, sellingSubtotal);
    if (check.valid) {
      couponDiscount = check.discount;
      appliedCoupon = check.code;
    }
  }

  const subtotalAfterCoupon = Math.max(0, sellingSubtotal - couponDiscount);
  const deliveryFee =
    items.length === 0 || subtotalAfterCoupon >= FREE_DELIVERY_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_FEE;

  const freeDeliveryRemaining =
    items.length === 0
      ? FREE_DELIVERY_THRESHOLD
      : Math.max(0, FREE_DELIVERY_THRESHOLD - subtotalAfterCoupon);

  const freeDeliveryProgress =
    items.length === 0
      ? 0
      : Math.min(
          100,
          Math.round((subtotalAfterCoupon / FREE_DELIVERY_THRESHOLD) * 100)
        );

  const totalPayable = subtotalAfterCoupon + deliveryFee;
  const totalSavings = productDiscount + couponDiscount;
  const gstIncluded = Math.round(totalPayable * (12 / 112));

  return {
    mrpTotal,
    sellingSubtotal,
    productDiscount,
    couponDiscount,
    appliedCoupon,
    deliveryFee,
    freeDeliveryRemaining,
    freeDeliveryProgress,
    totalPayable,
    totalSavings,
    gstIncluded,
  };
}
