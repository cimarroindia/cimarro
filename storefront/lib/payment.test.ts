import assert from "node:assert/strict";
import test from "node:test";
import {
  detectCardBrand,
  formatCardExpiry,
  formatCardNumber,
  isValidLuhn,
} from "./payment.ts";

test("isValidLuhn validates card numbers accurately", () => {
  assert.equal(isValidLuhn("4532 0155 8291 0012"), false);
  assert.equal(isValidLuhn("4111 1111 1111 1111"), true);
  assert.equal(isValidLuhn("1234"), false);
});

test("detectCardBrand identifies Visa, Mastercard, RuPay, and Amex", () => {
  assert.equal(detectCardBrand("4111"), "VISA");
  assert.equal(detectCardBrand("5200"), "MASTERCARD");
  assert.equal(detectCardBrand("6070"), "RUPAY");
  assert.equal(detectCardBrand("3782"), "AMEX");
});

test("formatCardNumber and formatCardExpiry format input as typed", () => {
  assert.equal(formatCardNumber("4111222233334444"), "4111 2222 3333 4444");
  assert.equal(formatCardExpiry("0828"), "08/28");
});
