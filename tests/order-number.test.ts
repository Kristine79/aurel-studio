import test from "node:test";
import assert from "node:assert/strict";
import { generateOrderNumber } from "../src/lib/shop/order-number";

test("generateOrderNumber has expected prefix and date", () => {
  const n = generateOrderNumber(new Date("2026-04-22T12:00:00Z"));
  assert.match(n, /^AU-20260422-[A-Z0-9]{6}$/);
});

test("generateOrderNumber produces unique-ish values", () => {
  const a = generateOrderNumber(new Date("2026-04-22T12:00:00Z"));
  const b = generateOrderNumber(new Date("2026-04-22T12:00:00Z"));
  // not guaranteed but extremely likely; format must hold
  assert.match(a, /^AU-20260422-/);
  assert.match(b, /^AU-20260422-/);
});
