import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const customers = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { orders: true } }, orders: { select: { total: true, paymentStatus: true } } },
  }).catch(() => [] as Awaited<ReturnType<typeof prisma.user.findMany<{ include: { _count: { select: { orders: true } }; orders: { select: { total: true; paymentStatus: true } } } }>>>);

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-serif text-3xl">Customers</h2>
        <p className="text-sm text-muted mt-1">{customers.length} registered users.</p>
      </div>
      <div className="overflow-x-auto border border-line bg-[#fcfbf8]">
        <table className="w-full text-sm min-w-[720px]">
          <thead>
            <tr className="border-b border-line text-left text-[11px] tracking-[0.1em] uppercase text-muted">
              <th className="p-4 font-medium">Name</th>
              <th className="p-4 font-medium">Email</th>
              <th className="p-4 font-medium">Role</th>
              <th className="p-4 font-medium">Orders</th>
              <th className="p-4 font-medium">Spend (paid)</th>
              <th className="p-4 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => {
              const spend = c.orders.filter((o) => o.paymentStatus === "PAID").reduce((s, o) => s + Number(o.total), 0);
              return (
                <tr key={c.id} className="border-b border-line last:border-0">
                  <td className="p-4">{c.name || "—"}</td>
                  <td className="p-4 text-muted">{c.email}</td>
                  <td className="p-4 text-muted uppercase text-xs tracking-[0.06em]">{c.role.toLowerCase()}</td>
                  <td className="p-4 text-muted">{c._count.orders}</td>
                  <td className="p-4">${spend.toFixed(2)}</td>
                  <td className="p-4 text-muted">{formatDate(c.createdAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
