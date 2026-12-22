"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { productFormSchema, discountFormSchema } from "@/lib/validators/shop";
import { slugify } from "@/lib/utils";

function guard() {
  return requireAdmin();
}

export async function createProductAction(formData: FormData) {
  const session = await guard();
  if (!session) return { error: "Unauthorized." };
  const raw = Object.fromEntries(formData.entries());
  const parsed = productFormSchema.safeParse(raw);
  if (!parsed.success) return { error: "Invalid product data." };
  const d = parsed.data;
  try {
    await prisma.product.create({
      data: {
        name: d.name,
        slug: d.slug || slugify(d.name),
        description: d.description,
        details: d.details || null,
        materials: d.materials || null,
        care: d.care || null,
        basePrice: d.basePrice,
        categoryId: d.categoryId,
        collectionId: d.collectionId || null,
        featured: !!d.featured,
        isNew: !!d.isNew,
        isActive: !!d.isActive,
      },
    });
  } catch (e: unknown) {
    const code = typeof e === "object" && e && "code" in e ? (e as { code?: string }).code : undefined;
    return { error: code === "P2002" ? "Slug already exists." : "Could not create product." };
  }
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { ok: true };
}

export async function updateProductAction(id: string, formData: FormData) {
  const session = await guard();
  if (!session) return { error: "Unauthorized." };
  const raw = Object.fromEntries(formData.entries());
  const parsed = productFormSchema.safeParse(raw);
  if (!parsed.success) return { error: "Invalid product data." };
  const d = parsed.data;
  try {
    await prisma.product.update({
      where: { id },
      data: {
        name: d.name,
        slug: d.slug,
        description: d.description,
        details: d.details || null,
        materials: d.materials || null,
        care: d.care || null,
        basePrice: d.basePrice,
        categoryId: d.categoryId,
        collectionId: d.collectionId || null,
        featured: !!d.featured,
        isNew: !!d.isNew,
        isActive: !!d.isActive,
      },
    });
  } catch (e: unknown) {
    const code = typeof e === "object" && e && "code" in e ? (e as { code?: string }).code : undefined;
    return { error: code === "P2002" ? "Slug already exists." : "Could not update product." };
  }
  revalidatePath("/admin/products");
  revalidatePath(`/product/${d.slug}`);
  revalidatePath("/shop");
  return { ok: true };
}

export async function deleteProductAction(id: string) {
  const session = await guard();
  if (!session) return { error: "Unauthorized." };
  // prevent delete if has orders
  const orderCount = await prisma.orderItem.count({ where: { productId: id } });
  if (orderCount > 0) {
    await prisma.product.update({ where: { id }, data: { isActive: false } });
    revalidatePath("/admin/products");
    return { ok: true, message: "Product has orders and was deactivated instead of deleted." };
  }
  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { ok: true };
}

export async function createCategoryAction(formData: FormData) {
  const session = await guard();
  if (!session) return { error: "Unauthorized." };
  const name = String(formData.get("name") || "").trim();
  const slug = String(formData.get("slug") || slugify(name)).trim();
  const description = String(formData.get("description") || "").trim();
  if (!name || !slug) return { error: "Name and slug are required." };
  try {
    await prisma.category.create({ data: { name, slug, description: description || null } });
  } catch {
    return { error: "Could not create category (slug may already exist)." };
  }
  revalidatePath("/admin/categories");
  return { ok: true };
}

export async function deleteCategoryAction(id: string) {
  const session = await guard();
  if (!session) return { error: "Unauthorized." };
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) return { error: "Category has products. Reassign them first." };
  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
  return { ok: true };
}

export async function updateVariantStockAction(variantId: string, stock: number) {
  const session = await guard();
  if (!session) return { error: "Unauthorized." };
  if (!Number.isInteger(stock) || stock < 0) return { error: "Stock must be a non-negative integer." };
  await prisma.productVariant.update({ where: { id: variantId }, data: { stock } });
  revalidatePath("/admin/inventory");
  revalidatePath("/shop");
  return { ok: true };
}

export async function updateOrderStatusAction(orderId: string, status: string) {
  const session = await guard();
  if (!session) return { error: "Unauthorized." };
  const allowed = ["PENDING", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];
  if (!allowed.includes(status)) return { error: "Invalid status." };
  await prisma.order.update({ where: { id: orderId }, data: { status: status as "PENDING" | "PAID" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "REFUNDED" } });
  revalidatePath("/admin/orders");
  return { ok: true };
}

export async function createDiscountAction(formData: FormData) {
  const session = await guard();
  if (!session) return { error: "Unauthorized." };
  const raw = Object.fromEntries(formData.entries());
  const parsed = discountFormSchema.safeParse(raw);
  if (!parsed.success) return { error: "Invalid discount data." };
  const d = parsed.data;
  try {
    await prisma.discountCode.create({
      data: {
        code: d.code,
        description: d.description || null,
        type: d.type,
        value: d.value,
        minSubtotal: d.minSubtotal ?? null,
        maxUses: d.maxUses ?? null,
        startsAt: d.startsAt ? new Date(d.startsAt) : null,
        endsAt: d.endsAt ? new Date(d.endsAt) : null,
        isActive: !!d.isActive,
      },
    });
  } catch {
    return { error: "Could not create discount (code may already exist)." };
  }
  revalidatePath("/admin/discounts");
  return { ok: true };
}

export async function toggleDiscountAction(id: string, isActive: boolean) {
  const session = await guard();
  if (!session) return { error: "Unauthorized." };
  await prisma.discountCode.update({ where: { id }, data: { isActive } });
  revalidatePath("/admin/discounts");
  return { ok: true };
}
