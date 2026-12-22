import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  let paidOrders: { total: unknown; createdAt: Date; subtotal: unknown; discountTotal: unknown }[] = [];
  let totalOrders = 0;
  let customers = 0;
  let topProducts: { productName: string; _sum: { quantity: number | null; lineTotal: unknown } }[] = [];
  let recentPaid: { number: string; createdAt: Date; total: unknown; email: string }[] = [];

  try {
    [paidOrders, totalOrders, customers, topProducts, recentPaid] = await Promise.all([
      prisma.order.findMany({ where: { paymentStatus: "PAID" }, select: { total: true, createdAt: true, subtotal: true, discountTotal: true } }),
      prisma.order.count(),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.orderItem.groupBy({ by: ["productName"], _sum: { quantity: true, lineTotal: true }, orderBy: { _sum: { lineTotal: "desc" } }, take: 5 }),
      prisma.order.findMany({ where: { paymentStatus: "PAID" }, orderBy: { createdAt: "desc" }, take: 10, select: { number: true, createdAt: true, total: true, email: true } }),
    ]);
  } catch {
    // DB unavailable
  }

  const revenue = paidOrders.reduce((s, o) => s + Number(o.total), 0);
  const avgOrder = paidOrders.length ? revenue / paidOrders.length : 0;
  const discounts = paidOrders.reduce((s, o) => s + Number(o.discountTotal), 0);

  const cards = [
    { label: "Revenue (paid)", value: formatPrice(revenue) },
    { label: "Paid orders", value: String(paidOrders.length) },
    { label: "Avg. order value", value: formatPrice(avgOrder) },
    { label: "Conversion base", value: `${customers} customers / ${totalOrders} orders` },
    { label: "Discounts given", value: formatPrice(discounts) },
  ];

  return (
    <div className="space-y-10">
      <div>
        <h2 className="font-serif text-3xl mb-6">Sales analytics</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {cards.map((c) => (
            <div key={c.label} className="border border-line bg-[#fcfbf8] p-5">
              <p className="label mb-3">{c.label}</p>
              <p className="font-serif text-2xl leading-tight">{c.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-8 xl:grid-cols-2">
        <div className="border border-line bg-[#fcfbf8] p-6">
          <h3 className="font-serif text-2xl mb-5">Top products</h3>
          <div className="divide-y divide-line">
            {topProducts.length === 0 ? <p className="text-sm text-muted py-4">No sales data yet.</p> : topProducts.map((p) => (
              <div key={p.productName} className="flex items-center justify-between gap-4 py-4 text-sm">
                <div>
                  <p>{p.productName}</p>
                  <p className="text-xs text-muted mt-1">{p._sum.quantity ?? 0} sold</p>
                </div>
                <p>{formatPrice(Number(p._sum.lineTotal || 0))}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-line bg-[#fcfbf8] p-6">
          <h3 className="font-serif text-2xl mb-5">Recent paid orders</h3>
          <div className="divide-y divide-line">
            {recentPaid.length === 0 ? <p className="text-sm text-muted py-4">No paid orders yet.</p> : recentPaid.map((o) => (
              <div key={o.number} className="flex items-center justify-between gap-4 py-4 text-sm">
                <div>
                  <p>{o.number}</p>
                  <p className="text-xs text-muted mt-1">{o.email}</p>
                </div>
                <p>{formatPrice(Number(o.total))}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="text-xs text-muted">Analytics are calculated from live order data. This dashboard is intentionally simple for the portfolio demo.</p>
    </div>
  );
}
