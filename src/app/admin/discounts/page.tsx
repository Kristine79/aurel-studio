import { prisma } from "@/lib/prisma";
import { DiscountsAdmin } from "@/components/admin/discounts-admin";

export const dynamic = "force-dynamic";

export default async function AdminDiscountsPage() {
  const discounts = await prisma.discountCode.findMany({ orderBy: { createdAt: "desc" } }).catch(() => []);
  return (
    <div>
      <div className="mb-6">
        <h2 className="font-serif text-3xl">Discounts</h2>
        <p className="text-sm text-muted mt-1">Manage promo codes and offers.</p>
      </div>
      <DiscountsAdmin discounts={discounts.map((d) => ({
        id: d.id, code: d.code, description: d.description, type: d.type, value: Number(d.value),
        minSubtotal: d.minSubtotal ? Number(d.minSubtotal) : null, maxUses: d.maxUses, usedCount: d.usedCount, isActive: d.isActive,
      }))} />
    </div>
  );
}
