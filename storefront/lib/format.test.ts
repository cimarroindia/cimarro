import assert from "node:assert/strict";
import test from "node:test";
import { formatDiscount, formatINR } from "./format.ts";

test("formatINR formats Indian currency with grouping", () => {
  assert.equal(formatINR(499), "₹499");
  assert.equal(formatINR(1699), "₹1,699");
  assert.equal(formatINR(125000), "₹1,25,000");
});

test("formatDiscount formats positive percentages and omits zero", () => {
  assert.equal(formatDiscount(30), "30% OFF");
  assert.equal(formatDiscount(0), "");
  assert.equal(formatDiscount(-5), "");
});
