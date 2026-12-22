import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

type RecentOrder = Awaited<ReturnType<typeof prisma.order.findMany<{ include: { _count: { select: { items: true } } } }>>>;
type LowStockVariant = Awaited<ReturnType<typeof prisma.productVariant.findMany<{ include: { product: true } }>>>;

export default async function AdminDashboardPage() {
  let orders = 0;
  let revenueTotal: unknown = 0;
  let productsCount = 0;
  let customersCount = 0;
  let lowStock: LowStockVariant = [];
  let recentOrders: RecentOrder = [];

  try {
    const [o, rev, p, c, ls, ro] = await Promise.all([
      prisma.order.count(),
      prisma.order.aggregate({ where: { paymentStatus: "PAID" }, _sum: { total: true } }),
      prisma.product.count(),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.productVariant.findMany({
        where: { isActive: true, stock: { lte: 5 } },
        include: { product: true },
        orderBy: { stock: "asc" },
        take: 8,
      }),
      prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { _count: { select: { items: true } } } }),
    ]);
    orders = o;
    revenueTotal = rev._sum.total;
    productsCount = p;
    customersCount = c;
    lowStock = ls;
    recentOrders = ro;
  } catch {
    // DB unavailable
  }

  const cards = [
    { label: "Total revenue", value: formatPrice(Number(revenueTotal || 0)) },
    { label: "Orders", value: String(orders) },
    { label: "Products", value: String(productsCount) },
    { label: "Customers", value: String(customersCount) },
  ];

  return (
    <div className="space-y-10">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="border border-line bg-[#fcfbf8] p-6">
            <p className="label mb-3">{card.label}</p>
            <p className="font-serif text-4xl">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-8 xl:grid-cols-2">
        <div className="border border-line bg-[#fcfbf8] p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-2xl">Recent orders</h2>
            <Link href="/admin/orders" className="text-xs tracking-[0.1em] uppercase underline underline-offset-4 text-muted">View all</Link>
          </div>
          <div className="divide-y divide-line">
            {recentOrders.length === 0 ? <p className="text-sm text-muted py-4">No orders yet.</p> : recentOrders.map((o) => (
              <div key={o.id} className="flex items-center justify-between gap-4 py-4 text-sm">
                <div>
                  <p>{o.number}</p>
                  <p className="text-xs text-muted mt-1">{o.email} · {o._count.items} items</p>
                </div>
                <div className="text-right">
                  <p>{formatPrice(Number(o.total))}</p>
                  <p className="text-[11px] uppercase tracking-[0.08em] text-muted mt-1">{o.paymentStatus.toLowerCase()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-line bg-[#fcfbf8] p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-2xl">Low stock</h2>
            <Link href="/admin/inventory" className="text-xs tracking-[0.1em] uppercase underline underline-offset-4 text-muted">Manage</Link>
          </div>
          <div className="divide-y divide-line">
            {lowStock.length === 0 ? <p className="text-sm text-muted py-4">No low-stock items.</p> : lowStock.map((v) => (
              <div key={v.id} className="flex items-center justify-between gap-4 py-4 text-sm">
                <div>
                  <p>{v.product.name}</p>
                  <p className="text-xs text-muted mt-1">{v.color} / {v.size} · {v.sku}</p>
                </div>
                <p className={v.stock === 0 ? "text-[#8b2e2e]" : "text-[#8a5a2b]"}>{v.stock} left</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
