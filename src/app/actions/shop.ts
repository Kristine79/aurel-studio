"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getOrCreateCart, getCart } from "@/lib/shop/cart";
import { addToCartSchema, updateCartItemSchema } from "@/lib/validators/shop";

export async function addToCartAction(input: unknown) {
  const parsed = addToCartSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid request." };
  const { productId, variantId, quantity } = parsed.data;

  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    include: { product: true },
  });
  if (!variant || !variant.isActive || !variant.product.isActive || variant.productId !== productId) {
    return { error: "This product option is unavailable." };
  }
  if (variant.stock < quantity) {
    return { error: `Only ${variant.stock} item(s) available.` };
  }

  const session = await auth().catch(() => null);
  const cart = await getOrCreateCart(session?.user?.id);

  const existing = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
  });
  const newQty = (existing?.quantity ?? 0) + quantity;
  if (newQty > 10) return { error: "You can add up to 10 units of this item." };
  if (newQty > variant.stock) return { error: `Only ${variant.stock} item(s) available.` };

  if (existing) {
    await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: newQty } });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId, variantId, quantity },
    });
  }

  revalidatePath("/cart");
  return { ok: true };
}

export async function updateCartItemAction(input: unknown) {
  const parsed = updateCartItemSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid request." };
  const { itemId, quantity } = parsed.data;

  const session = await auth().catch(() => null);
  const cart = await getCart(session?.user?.id);
  if (!cart) return { error: "Cart not found." };

  const item = await prisma.cartItem.findUnique({ where: { id: itemId }, include: { variant: true } });
  if (!item || item.cartId !== cart.id) return { error: "Cart item not found." };

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  } else {
    if (quantity > item.variant.stock) return { error: `Only ${item.variant.stock} item(s) available.` };
    await prisma.cartItem.update({ where: { id: itemId }, data: { quantity } });
  }

  revalidatePath("/cart");
  return { ok: true };
}

export async function removeCartItemAction(itemId: string) {
  const session = await auth().catch(() => null);
  const cart = await getCart(session?.user?.id);
  if (!cart) return { error: "Cart not found." };
  const item = await prisma.cartItem.findUnique({ where: { id: itemId } });
  if (!item || item.cartId !== cart.id) return { error: "Cart item not found." };
  await prisma.cartItem.delete({ where: { id: itemId } });
  revalidatePath("/cart");
  return { ok: true };
}

export async function toggleWishlistAction(productId: string) {
  const session = await auth().catch(() => null);
  if (!session?.user?.id) return { error: "Please sign in to save items to your wishlist." };

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId: session.user.id, productId } },
  });

  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    revalidatePath("/wishlist");
    return { ok: true, added: false };
  }

  await prisma.wishlistItem.create({ data: { userId: session.user.id, productId } });
  revalidatePath("/wishlist");
  return { ok: true, added: true };
}
