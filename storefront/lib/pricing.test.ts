import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateBagPricing,
  FREE_DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_FEE,
  validateCoupon,
} from "./pricing.ts";

test("calculateBagPricing returns zeros for empty bag", () => {
  const result = calculateBagPricing([]);
  assert.equal(result.mrpTotal, 0);
  assert.equal(result.sellingSubtotal, 0);
  assert.equal(result.productDiscount, 0);
  assert.equal(result.couponDiscount, 0);
  assert.equal(result.deliveryFee, 0);
  assert.equal(result.totalPayable, 0);
  assert.equal(result.totalSavings, 0);
  assert.equal(result.freeDeliveryRemaining, FREE_DELIVERY_THRESHOLD);
});

test("calculateBagPricing charges delivery below ₹999 and waives at ₹999+", () => {
  const below = calculateBagPricing([{ price: 799, mrp: 999, quantity: 1 }]);
  assert.equal(below.deliveryFee, STANDARD_DELIVERY_FEE);
  assert.equal(below.freeDeliveryRemaining, 200);
  assert.equal(below.totalPayable, 799 + STANDARD_DELIVERY_FEE);
  assert.equal(below.productDiscount, 200);

  const exact = calculateBagPricing([{ price: 999, mrp: 1299, quantity: 1 }]);
  assert.equal(exact.deliveryFee, 0);
  assert.equal(exact.freeDeliveryRemaining, 0);
  assert.equal(exact.freeDeliveryProgress, 100);
  assert.equal(exact.totalPayable, 999);
});

test("validateCoupon handles WELCOME10, FLAT200, minSubtotal, and invalid codes", () => {
  const invalid = validateCoupon("BADCODE", 1500);
  assert.equal(invalid.valid, false);
  assert.equal(invalid.discount, 0);

  const welcome = validateCoupon(" welcome10 ", 1699);
  assert.equal(welcome.valid, true);
  assert.equal(welcome.code, "WELCOME10");
  assert.equal(welcome.discount, 170);

  const flatTooLow = validateCoupon("FLAT200", 899);
  assert.equal(flatTooLow.valid, false);

  const flatValid = validateCoupon("FLAT200", 1200);
  assert.equal(flatValid.valid, true);
  assert.equal(flatValid.discount, 200);
});

test("calculateBagPricing applies coupon discount before delivery threshold check", () => {
  const res = calculateBagPricing(
    [{ price: 1050, mrp: 1500, quantity: 1 }],
    "WELCOME10"
  );
  // 10% of 1050 = 105 -> subtotalAfterCoupon = 945 (< 999 -> deliveryFee = 99)
  assert.equal(res.couponDiscount, 105);
  assert.equal(res.appliedCoupon, "WELCOME10");
  assert.equal(res.deliveryFee, STANDARD_DELIVERY_FEE);
  assert.equal(res.totalPayable, 945 + STANDARD_DELIVERY_FEE);
  assert.equal(res.totalSavings, 450 + 105);
});
