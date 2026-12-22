import test from "node:test";
import assert from "node:assert/strict";
import { decrementStockForItems, InventoryError } from "../src/lib/shop/inventory";

type UpdateArgs = { where: unknown; data: unknown };
type MockTx = {
  productVariant: {
    updateMany: (args: UpdateArgs) => Promise<{ count: number }>;
    findUnique: (args: unknown) => Promise<{ stock: number; sku: string; isActive: boolean } | null>;
  };
};

test("decrementStockForItems decrements each item atomically", async () => {
  const calls: UpdateArgs[] = [];
  const tx: MockTx = {
    productVariant: {
      updateMany: async (args: UpdateArgs) => {
        calls.push(args);
        return { count: 1 };
      },
      findUnique: async () => null,
    },
  };

  await decrementStockForItems(tx as never, [
    { variantId: "v1", quantity: 2, sku: "SKU-1" },
    { variantId: "v2", quantity: 1, sku: "SKU-2" },
  ]);

  assert.equal(calls.length, 2);
  assert.deepEqual(calls[0].where, { id: "v1", isActive: true, stock: { gte: 2 } });
  assert.deepEqual(calls[0].data, { stock: { decrement: 2 } });
});

test("decrementStockForItems throws InventoryError when stock is insufficient", async () => {
  const tx: MockTx = {
    productVariant: {
      updateMany: async () => ({ count: 0 }),
      findUnique: async () => ({ stock: 1, sku: "SKU-1", isActive: true }),
    },
  };

  await assert.rejects(
    () => decrementStockForItems(tx as never, [{ variantId: "v1", quantity: 2, sku: "SKU-1" }]),
    (err: unknown) => err instanceof InventoryError && /Insufficient stock/.test(err.message),
  );
});

test("decrementStockForItems throws when variant unavailable", async () => {
  const tx: MockTx = {
    productVariant: {
      updateMany: async () => ({ count: 0 }),
      findUnique: async () => ({ stock: 0, sku: "SKU-1", isActive: false }),
    },
  };

  await assert.rejects(
    () => decrementStockForItems(tx as never, [{ variantId: "v1", quantity: 1, sku: "SKU-1" }]),
    (err: unknown) => err instanceof InventoryError && /no longer available/.test(err.message),
  );
});
