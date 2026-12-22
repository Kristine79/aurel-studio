import { prisma } from "@/lib/prisma";

export async function getValidDiscount(code: string, subtotal: number) {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  const discount = await prisma.discountCode.findUnique({ where: { code: normalized } });
  if (!discount || !discount.isActive) return null;
  const now = new Date();
  if (discount.startsAt && discount.startsAt > now) return null;
  if (discount.endsAt && discount.endsAt < now) return null;
  if (discount.maxUses !== null && discount.usedCount >= discount.maxUses) return null;
  if (discount.minSubtotal && subtotal < Number(discount.minSubtotal)) return null;
  return discount;
}
