import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { decrementStockForItems } from "@/lib/shop/inventory";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not configured");
  return new Stripe(key);
}

export async function POST(req: NextRequest) {
  const signature = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: "Webhook not configured." }, { status: 400 });
  }

  const body = await req.text();

  let event: Stripe.Event;
  try {
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    console.error("Stripe webhook signature verification failed:", message);
    return NextResponse.json({ error: `Webhook signature verification failed: ${message}` }, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      await handleCheckoutCompleted(event, session);
    } else if (event.type === "checkout.session.expired") {
      const session = event.data.object as Stripe.Checkout.Session;
      await handleCheckoutExpired(event, session);
    } else {
      // Record other events for idempotency/audit if desired; ignore safely.
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Stripe webhook handler error:", err);
    // Return 500 so Stripe retries for transient failures.
    return NextResponse.json({ error: "Webhook handler failed." }, { status: 500 });
  }
}

async function handleCheckoutCompleted(event: Stripe.Event, session: Stripe.Checkout.Session) {
  const orderId = session.metadata?.orderId || session.client_reference_id;
  if (!orderId) {
    console.warn("checkout.session.completed missing orderId", { eventId: event.id });
    return;
  }

  // Fast idempotency check
  const existingEvent = await prisma.paymentEvent.findUnique({ where: { stripeEventId: event.id } });
  if (existingEvent) return;

  await prisma.$transaction(async (tx) => {
    // Idempotency inside transaction
    const already = await tx.paymentEvent.findUnique({ where: { stripeEventId: event.id } });
    if (already) return;

    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true, discounts: true },
    });
    if (!order) {
      // Record event anyway to avoid retries storm; order missing is unexpected.
      await tx.paymentEvent.create({
        data: { stripeEventId: event.id, type: event.type, stripeSessionId: session.id },
      });
      return;
    }

    // Record event first (unique constraint protects against races)
    await tx.paymentEvent.create({
      data: {
        orderId: order.id,
        stripeEventId: event.id,
        type: event.type,
        stripeSessionId: session.id,
      },
    });

    // If already paid, don't decrement stock again.
    if (order.paymentStatus === "PAID") {
      return;
    }

    // Decrement stock atomically. If this fails, transaction rolls back and Stripe will retry.
    await decrementStockForItems(
      tx,
      order.items.map((i) => ({ variantId: i.variantId, quantity: i.quantity, sku: i.sku })),
    );

    await tx.order.update({
      where: { id: order.id },
      data: {
        status: "PAID",
        paymentStatus: "PAID",
        stripePaymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null,
        stripeSessionId: session.id,
      },
    });

    // Increment discount usage once per paid order.
    for (const od of order.discounts) {
      if (od.discountCodeId) {
        await tx.discountCode.update({
          where: { id: od.discountCodeId },
          data: { usedCount: { increment: 1 } },
        });
      }
    }

    // Clear cart for signed-in user.
    if (order.userId) {
      const cart = await tx.cart.findUnique({ where: { userId: order.userId } });
      if (cart) {
        await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      }
    }
  });
}

async function handleCheckoutExpired(event: Stripe.Event, session: Stripe.Checkout.Session) {
  const orderId = session.metadata?.orderId || session.client_reference_id;
  if (!orderId) return;

  const existingEvent = await prisma.paymentEvent.findUnique({ where: { stripeEventId: event.id } });
  if (existingEvent) return;

  await prisma.$transaction(async (tx) => {
    const already = await tx.paymentEvent.findUnique({ where: { stripeEventId: event.id } });
    if (already) return;

    const order = await tx.order.findUnique({ where: { id: orderId } });
    await tx.paymentEvent.create({
      data: {
        orderId: order?.id,
        stripeEventId: event.id,
        type: event.type,
        stripeSessionId: session.id,
      },
    });

    if (order && order.paymentStatus !== "PAID") {
      await tx.order.update({
        where: { id: order.id },
        data: { status: "CANCELLED", paymentStatus: "FAILED" },
      });
    }
  });
}
