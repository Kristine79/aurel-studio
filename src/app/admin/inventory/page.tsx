import { prisma } from "@/lib/prisma";
import { InventoryTable } from "@/components/admin/inventory-table";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const variants = await prisma.productVariant.findMany({
    include: { product: { select: { name: true, slug: true } } },
    orderBy: [{ stock: "asc" }, { product: { name: "asc" } }],
  }).catch(() => []);

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-serif text-3xl">Inventory</h2>
        <p className="text-sm text-muted mt-1">Manage stock levels by SKU. Changes apply immediately.</p>
      </div>
      <InventoryTable variants={variants.map((v) => ({
        id: v.id, sku: v.sku, productName: v.product.name, color: v.color, size: v.size, stock: v.stock, isActive: v.isActive,
      }))} />
    </div>
  );
}
