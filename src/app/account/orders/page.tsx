import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { formatPrice, formatDate } from "@/lib/format";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order History" };

export default async function OrdersPage() {
  const session = await auth().catch(() => null);
  if (!session?.user) redirect("/account/login");

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  }).catch(() => []);

  return (
    <div className="pb-16 md:pb-24">
      <div className="border-b border-line">
        <Container className="py-12 md:py-16">
          <p className="label mb-4"><Link href="/account" className="hover:text-foreground">Account</Link> / Orders</p>
          <h1 className="editorial-title text-5xl md:text-6xl">Order history</h1>
        </Container>
      </div>
      <Container className="pt-10">
        {orders.length === 0 ? (
          <div className="py-16 text-center border border-line">
            <p className="text-muted mb-4">No orders yet.</p>
            <Link href="/shop" className="btn-primary">Shop now</Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <Link key={order.id} href={`/account/orders/${order.number}`} className="block border border-line bg-[#fcfbf8] p-6 hover:border-[#b8b2a9] transition-colors">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-sm font-medium">{order.number}</p>
                    <p className="text-xs text-muted mt-1">{formatDate(order.createdAt)}</p>
                    <p className="text-xs text-muted mt-2">{order.items.length} {order.items.length === 1 ? "item" : "items"}</p>
                  </div>
                  <div className="md:text-right">
                    <p className="text-sm">{formatPrice(Number(order.total))}</p>
                    <p className="text-[11px] tracking-[0.08em] uppercase text-muted mt-2">{order.paymentStatus.toLowerCase()} · {order.status.toLowerCase()}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}
