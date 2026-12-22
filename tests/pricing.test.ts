import test from "node:test";
import assert from "node:assert/strict";
import { calcSubtotal, calcDiscount, calcShipping, calcOrderTotals, roundMoney } from "../src/lib/shop/pricing";

test("roundMoney rounds to two decimals", () => {
  assert.equal(roundMoney(10.005), 10.01);
  assert.equal(roundMoney(1.335), 1.34);
});

test("calcSubtotal sums unitPrice * quantity", () => {
  const subtotal = calcSubtotal([
    { unitPrice: 120, quantity: 2 },
    { unitPrice: 65, quantity: 1 },
  ]);
  assert.equal(subtotal, 305);
});

test("calcDiscount percent applies to subtotal", () => {
  const discount = calcDiscount(200, { type: "PERCENT", value: 10 });
  assert.equal(discount, 20);
});

test("calcDiscount fixed is capped at subtotal", () => {
  const discount = calcDiscount(30, { type: "FIXED", value: 50 });
  assert.equal(discount, 30);
});

test("calcDiscount respects minSubtotal", () => {
  const discount = calcDiscount(80, { type: "PERCENT", value: 10, minSubtotal: 100 });
  assert.equal(discount, 0);
});

test("calcShipping gives free standard shipping over threshold", () => {
  assert.equal(calcShipping(150, "standard"), 0);
  assert.equal(calcShipping(149.99, "standard"), 15);
});

test("calcShipping returns express price", () => {
  assert.equal(calcShipping(50, "express"), 25);
});

test("calcOrderTotals calculates full total consistently", () => {
  const totals = calcOrderTotals({
    items: [{ unitPrice: 200, quantity: 1 }, { unitPrice: 50, quantity: 2 }],
    shippingMethod: "express",
    discount: { type: "PERCENT", value: 10 },
  });
  // subtotal 300, discount 30, discounted 270, shipping 25, tax 21.6, total 316.6
  assert.deepEqual(totals, {
    subtotal: 300,
    discountTotal: 30,
    shippingTotal: 25,
    taxTotal: 21.6,
    total: 316.6,
  });
});
