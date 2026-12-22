"use server";

import { getCartSessionId } from "@/lib/shop/cart";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function clearCartAction() {
  const session = await auth().catch(() => null);
  if (session?.user?.id) {
    const cart = await prisma.cart.findUnique({ where: { userId: session.user.id } });
    if (cart) await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  } else {
    const sessionId = await getCartSessionId();
    if (sessionId) {
      const cart = await prisma.cart.findUnique({ where: { sessionId } });
      if (cart) await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    }
  }
  revalidatePath("/cart");
}
