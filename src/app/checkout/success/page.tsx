import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { formatPrice } from "@/lib/format";
import { ClearCartOnMount } from "@/components/store/clear-cart-on-mount";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order Confirmed" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const sp = await searchParams;
  const orderNumber = typeof sp.order === "string" ? sp.order : undefined;
  const sessionId = typeof sp.session_id === "string" ? sp.session_id : undefined;

  const order = orderNumber
    ? await prisma.order.findUnique({
        where: { number: orderNumber },
        include: { items: true },
      }).catch(() => null)
    : sessionId
      ? await prisma.order.findFirst({ where: { stripeSessionId: sessionId }, include: { items: true } }).catch(() => null)
      : null;

  const paid = order?.paymentStatus === "PAID";

  return (
    <div className="pb-16 md:pb-24">
      {order && <ClearCartOnMount />}
      <Container className="py-16 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="label mb-4">{paid ? "Order confirmed" : "Payment received"}</p>
          <h1 className="editorial-title text-5xl md:text-6xl mb-6">
            {paid ? "Thank you for your order." : "We’re confirming your order."}
          </h1>
          <p className="text-sm leading-7 text-muted max-w-md mx-auto">
            {paid
              ? "Your payment was confirmed and your order is being prepared. This is a portfolio demo — no real charge was made."
              : "Your Stripe test payment was submitted. If confirmation is still processing, refresh this page in a moment. This is a portfolio demo — no real charge was made."}
          </p>
        </div>

        {order && (
          <div className="mx-auto mt-14 max-w-3xl border border-line bg-[#fcfbf8] p-6 md:p-10">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between border-b border-line pb-6">
              <div>
                <p className="label mb-2">Order number</p>
                <p className="font-serif text-2xl">{order.number}</p>
              </div>
              <div className="md:text-right">
                <p className="label mb-2">Status</p>
                <p className="text-sm">{paid ? "Paid" : "Payment processing"}</p>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-4 text-sm">
                  <div>
                    <p>{item.productName}</p>
                    <p className="text-xs text-muted mt-1">{item.variantName} &middot; Qty {item.quantity}</p>
                  </div>
                  <p>{formatPrice(Number(item.lineTotal))}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-line pt-5 space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatPrice(Number(order.subtotal))}</span></div>
              <div className="flex justify-between"><span className="text-muted">Discount</span><span>{Number(order.discountTotal) > 0 ? `- ${formatPrice(Number(order.discountTotal))}` : "—"}</span></div>
              <div className="flex justify-between"><span className="text-muted">Shipping</span><span>{Number(order.shippingTotal) === 0 ? "Complimentary" : formatPrice(Number(order.shippingTotal))}</span></div>
              <div className="flex justify-between"><span className="text-muted">Tax</span><span>{formatPrice(Number(order.taxTotal))}</span></div>
              <div className="flex justify-between border-t border-line pt-4 text-base"><span>Total</span><span>{formatPrice(Number(order.total))}</span></div>
            </div>

            <div className="mt-8 border-t border-line pt-6 text-sm text-muted leading-7">
              <p className="text-foreground mb-1">Shipping to</p>
              <p>{order.shippingName}</p>
              <p>{order.shippingLine1}{order.shippingLine2 ? `, ${order.shippingLine2}` : ""}</p>
              <p>{order.shippingCity}{order.shippingState ? `, ${order.shippingState}` : ""} {order.shippingPostalCode}</p>
              <p>{order.shippingCountry}</p>
            </div>
          </div>
        )}

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href="/shop" className="btn-primary">Continue shopping</Link>
          <Link href="/account/orders" className="btn-secondary">View orders</Link>
        </div>
      </Container>
    </div>
  );
}
