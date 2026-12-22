import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { formatPrice, formatDate } from "@/lib/format";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order Details" };

type Props = { params: Promise<{ number: string }> };

export default async function OrderDetailPage({ params }: Props) {
  const session = await auth().catch(() => null);
  if (!session?.user) redirect("/account/login");
  const { number } = await params;

  const order = await prisma.order.findUnique({ where: { number }, include: { items: true } }).catch(() => null);
  if (!order || (order.userId !== session.user.id && session.user.role !== "ADMIN")) notFound();

  return (
    <div className="pb-16 md:pb-24">
      <div className="border-b border-line">
        <Container className="py-12 md:py-16">
          <p className="label mb-4"><Link href="/account/orders" className="hover:text-foreground">Orders</Link> / {order.number}</p>
          <h1 className="editorial-title text-5xl md:text-6xl">Order details</h1>
        </Container>
      </div>
      <Container className="pt-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="border border-line bg-[#fcfbf8] p-6 md:p-8">
              <div className="flex flex-wrap gap-6 justify-between border-b border-line pb-6 mb-6">
                <div><p className="label mb-1">Placed</p><p className="text-sm">{formatDate(order.createdAt)}</p></div>
                <div><p className="label mb-1">Payment</p><p className="text-sm uppercase tracking-[0.06em]">{order.paymentStatus.toLowerCase()}</p></div>
                <div><p className="label mb-1">Order status</p><p className="text-sm uppercase tracking-[0.06em]">{order.status.toLowerCase()}</p></div>
              </div>
              <div className="space-y-5">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between gap-4 text-sm border-b border-line pb-5 last:border-0 last:pb-0">
                    <div>
                      <p>{item.productName}</p>
                      <p className="text-xs text-muted mt-1">{item.variantName}</p>
                      <p className="text-xs text-muted mt-1">Qty {item.quantity} · {item.sku}</p>
                    </div>
                    <p>{formatPrice(Number(item.lineTotal))}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="lg:col-span-4 space-y-6">
            <div className="border border-line bg-[#fcfbf8] p-6">
              <p className="label mb-4">Summary</p>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatPrice(Number(order.subtotal))}</span></div>
                <div className="flex justify-between"><span className="text-muted">Discount</span><span>{Number(order.discountTotal) > 0 ? `- ${formatPrice(Number(order.discountTotal))}` : "—"}</span></div>
                <div className="flex justify-between"><span className="text-muted">Shipping</span><span>{Number(order.shippingTotal) === 0 ? "Complimentary" : formatPrice(Number(order.shippingTotal))}</span></div>
                <div className="flex justify-between"><span className="text-muted">Tax</span><span>{formatPrice(Number(order.taxTotal))}</span></div>
                <div className="flex justify-between border-t border-line pt-3 text-base"><span>Total</span><span>{formatPrice(Number(order.total))}</span></div>
              </div>
            </div>
            <div className="border border-line bg-[#fcfbf8] p-6">
              <p className="label mb-4">Shipping address</p>
              <div className="text-sm text-muted leading-7">
                <p className="text-foreground">{order.shippingName}</p>
                <p>{order.shippingLine1}{order.shippingLine2 ? `, ${order.shippingLine2}` : ""}</p>
                <p>{order.shippingCity}{order.shippingState ? `, ${order.shippingState}` : ""} {order.shippingPostalCode}</p>
                <p>{order.shippingCountry}</p>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
