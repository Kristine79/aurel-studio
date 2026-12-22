import { Prisma } from "@prisma/client";

type Tx = Prisma.TransactionClient;

export class InventoryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InventoryError";
  }
}

/**
 * Atomically decrements stock for each item. Throws InventoryError if any item
 * is unavailable. Uses conditional update to prevent overselling and double-decrement.
 */
export async function decrementStockForItems(
  tx: Tx,
  items: { variantId: string; quantity: number; sku?: string }[],
) {
  for (const item of items) {
    const updated = await tx.productVariant.updateMany({
      where: {
        id: item.variantId,
        isActive: true,
        stock: { gte: item.quantity },
      },
      data: {
        stock: { decrement: item.quantity },
      },
    });

    if (updated.count !== 1) {
      // Read current state for a helpful message
      const variant = await tx.productVariant.findUnique({
        where: { id: item.variantId },
        select: { stock: true, sku: true, isActive: true },
      });
      if (!variant || !variant.isActive) {
        throw new InventoryError(`Item ${item.sku ?? item.variantId} is no longer available.`);
      }
      throw new InventoryError(
        `Insufficient stock for ${variant.sku}. Requested ${item.quantity}, available ${variant.stock}.`,
      );
    }
  }
}
