"use server";

import { headers } from "next/headers";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getCart } from "@/lib/shop/cart";
import { checkoutSchema } from "@/lib/validators/shop";
import { calcOrderTotals } from "@/lib/shop/pricing";
import { getValidDiscount } from "@/lib/shop/discounts";
import { generateOrderNumber } from "@/lib/shop/order-number";


function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

export async function validatePromoAction(code: string, subtotal: number) {
  try {
    const discount = await getValidDiscount(code, subtotal);
    if (!discount) return { error: "This promo code is invalid or not applicable." };
    return {
      discount: {
        code: discount.code,
        type: discount.type as "PERCENT" | "FIXED",
        value: Number(discount.value),
        minSubtotal: discount.minSubtotal ? Number(discount.minSubtotal) : null,
      },
    };
  } catch {
    return { error: "Could not validate promo code. Please try again." };
  }
}

export async function createCheckoutSessionAction(input: unknown) {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Please check your details and try again." };
  }
  const data = parsed.data;

  const stripe = getStripe();
  if (!stripe) {
    return { error: "Stripe is not configured. Add STRIPE_SECRET_KEY (test mode) to enable checkout." };
  }

  const session = await auth().catch(() => null);
  const cart = await getCart(session?.user?.id);
  if (!cart || cart.items.length === 0) {
    return { error: "Your cart is empty." };
  }

  // Fresh stock/price check
  const variantIds = cart.items.map((i) => i.variantId);
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: { product: { include: { images: { orderBy: { position: "asc" }, take: 1 } } } },
  });
  const variantMap = new Map(variants.map((v) => [v.id, v]));

  for (const item of cart.items) {
    const v = variantMap.get(item.variantId);
    if (!v || !v.isActive || !v.product.isActive) {
      return { error: `${item.product.name} is no longer available.` };
    }
    if (v.stock < item.quantity) {
      return { error: `Insufficient stock for ${v.product.name} (${v.color} / ${v.size}). Only ${v.stock} left.` };
    }
  }

  const pricedItems = cart.items.map((item) => {
    const v = variantMap.get(item.variantId)!;
    return { unitPrice: Number(v.price), quantity: item.quantity };
  });

  const discount = data.promoCode ? await getValidDiscount(data.promoCode, pricedItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0)) : null;
  const discountInput = discount ? { type: discount.type as "PERCENT" | "FIXED", value: Number(discount.value), minSubtotal: discount.minSubtotal ? Number(discount.minSubtotal) : null } : null;

  const totals = calcOrderTotals({
    items: pricedItems,
    shippingMethod: data.shippingMethod,
    discount: discountInput,
  });

  // Reserve nothing here; stock is decremented atomically in webhook on payment success.
  // We still do an availability check above.
  const orderNumber = generateOrderNumber();
  const origin = (await headers()).get("origin") || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const order = await prisma.order.create({
    data: {
      number: orderNumber,
      userId: session?.user?.id ?? null,
      email: data.email.toLowerCase(),
      status: "PENDING",
      paymentStatus: "PENDING",
      currency: "USD",
      subtotal: totals.subtotal,
      discountTotal: totals.discountTotal,
      shippingTotal: totals.shippingTotal,
      taxTotal: totals.taxTotal,
      total: totals.total,
      shippingMethod: data.shippingMethod,
      shippingName: data.fullName,
      shippingPhone: data.phone || null,
      shippingLine1: data.line1,
      shippingLine2: data.line2 || null,
      shippingCity: data.city,
      shippingState: data.state || null,
      shippingPostalCode: data.postalCode,
      shippingCountry: data.country,
      notes: data.notes || null,
      items: {
        create: cart.items.map((item) => {
          const v = variantMap.get(item.variantId)!;
          return {
            productId: item.productId,
            variantId: item.variantId,
            productName: v.product.name,
            variantName: `${v.color} / ${v.size}`,
            sku: v.sku,
            unitPrice: Number(v.price),
            quantity: item.quantity,
            lineTotal: Number(v.price) * item.quantity,
            imageUrl: v.product.images[0]?.url ?? null,
          };
        }),
      },
      discounts: discount ? {
        create: {
          discountCodeId: discount.id,
          code: discount.code,
          amount: totals.discountTotal,
        },
      } : undefined,
    },
  });

  try {
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = cart.items.map((item) => {
      const v = variantMap.get(item.variantId)!;
      return {
        quantity: item.quantity,
        price_data: {
          currency: "usd",
          unit_amount: Math.round(Number(v.price) * 100),
          product_data: {
            name: v.product.name,
            description: `${v.color} / ${v.size}`,
            images: v.product.images[0]?.url ? [v.product.images[0].url] : [],
          },
        },
      };
    });

    if (totals.shippingTotal > 0) {
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: Math.round(totals.shippingTotal * 100),
          product_data: { name: "Shipping", description: data.shippingMethod.toUpperCase() },
        },
      });
    }

    if (totals.taxTotal > 0) {
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: Math.round(totals.taxTotal * 100),
          product_data: { name: "Estimated tax", description: "Demo tax calculation (8%)" },
        },
      });
    }

    const discounts: Stripe.Checkout.SessionCreateParams.Discount[] = [];
    if (totals.discountTotal > 0) {
      // Use a fixed-amount coupon matching the server-calculated discount to keep totals exact.
      const coupon = await stripe.coupons.create({
        duration: "once",
        amount_off: Math.round(totals.discountTotal * 100),
        currency: "usd",
        name: discount?.code ?? "DISCOUNT",
      });
      discounts.push({ coupon: coupon.id });
    }

    const stripeSession = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: data.email,
      client_reference_id: order.id,
      line_items: lineItems,
      discounts: discounts.length > 0 ? discounts : undefined,
      metadata: {
        orderId: order.id,
        orderNumber: order.number,
      },
      payment_intent_data: {
        metadata: {
          orderId: order.id,
          orderNumber: order.number,
        },
      },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}&order=${order.number}`,
      cancel_url: `${origin}/checkout/cancel?order=${order.number}`,
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { stripeSessionId: stripeSession.id },
    });

    return { url: stripeSession.url! };
  } catch (error) {
    console.error("Stripe checkout error:", error);
    await prisma.order.update({
      where: { id: order.id },
      data: { status: "CANCELLED", paymentStatus: "FAILED" },
    }).catch(() => null);
    return { error: "Could not start Stripe checkout. Please verify your Stripe test keys and try again." };
  }
}
