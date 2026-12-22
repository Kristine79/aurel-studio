import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/format";
import { AdminOrderStatus } from "@/components/admin/order-status";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: { items: true, user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  }).catch(() => []);

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-serif text-3xl">Orders</h2>
        <p className="text-sm text-muted mt-1">Latest 100 orders.</p>
      </div>
      <div className="space-y-4">
        {orders.length === 0 ? <p className="text-sm text-muted">No orders yet.</p> : orders.map((o) => (
          <div key={o.id} className="border border-line bg-[#fcfbf8] p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-sm font-medium">{o.number}</p>
                <p className="text-xs text-muted mt-1">{formatDate(o.createdAt)} · {o.email}</p>
                <p className="text-xs text-muted mt-1">{o.items.length} items · {o.shippingMethod}</p>
              </div>
              <div className="md:text-right">
                <p className="text-sm">{formatPrice(Number(o.total))}</p>
                <p className="text-[11px] uppercase tracking-[0.08em] text-muted mt-1">Payment: {o.paymentStatus.toLowerCase()}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
              <span className="text-xs text-muted uppercase tracking-[0.08em]">Status</span>
              <AdminOrderStatus orderId={o.id} current={o.status} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
