import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const CART_COOKIE = "aurel_cart";

export async function getOrCreateCartSessionId() {
  const store = await cookies();
  let id = store.get(CART_COOKIE)?.value;
  if (!id) {
    id = crypto.randomUUID();
    store.set(CART_COOKIE, id, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return id;
}

export async function getCartSessionId() {
  const store = await cookies();
  return store.get(CART_COOKIE)?.value ?? null;
}

export async function getOrCreateCart(userId?: string | null) {
  if (userId) {
    const existing = await prisma.cart.findUnique({
      where: { userId },
      include: cartInclude,
    });
    if (existing) return existing;
    // attach guest cart if exists
    const sessionId = await getCartSessionId();
    if (sessionId) {
      const guest = await prisma.cart.findUnique({ where: { sessionId }, include: cartInclude });
      if (guest) {
        return prisma.cart.update({
          where: { id: guest.id },
          data: { userId, sessionId: null },
          include: cartInclude,
        });
      }
    }
    return prisma.cart.create({ data: { userId }, include: cartInclude });
  }

  const sessionId = await getOrCreateCartSessionId();
  const existing = await prisma.cart.findUnique({
    where: { sessionId },
    include: cartInclude,
  });
  if (existing) return existing;
  return prisma.cart.create({ data: { sessionId }, include: cartInclude });
}

export async function getCart(userId?: string | null) {
  if (userId) {
    const cart = await prisma.cart.findUnique({ where: { userId }, include: cartInclude });
    if (cart) return cart;
  }
  const sessionId = await getCartSessionId();
  if (!sessionId) return null;
  return prisma.cart.findUnique({ where: { sessionId }, include: cartInclude });
}

export const cartInclude = {
  items: {
    include: {
      product: { include: { images: { orderBy: { position: "asc" as const }, take: 1 } } },
      variant: true,
    },
    orderBy: { createdAt: "asc" as const },
  },
} as const;

export type CartWithItems = NonNullable<Awaited<ReturnType<typeof getCart>>>;

export function cartSummary(cart: CartWithItems | null) {
  const items = cart?.items ?? [];
  const subtotal = items.reduce((sum, item) => sum + Number(item.variant.price) * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  return { subtotal, count, items };
}
