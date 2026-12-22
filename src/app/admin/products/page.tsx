import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: { category: true, _count: { select: { variants: true } } },
    orderBy: { createdAt: "desc" },
  }).catch(() => []);

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-serif text-3xl">Products</h2>
          <p className="text-sm text-muted mt-1">{products.length} products</p>
        </div>
        <Link href="/admin/products/new" className="btn-primary">New product</Link>
      </div>
      <div className="overflow-x-auto border border-line bg-[#fcfbf8]">
        <table className="w-full text-sm min-w-[760px]">
          <thead>
            <tr className="border-b border-line text-left text-[11px] tracking-[0.1em] uppercase text-muted">
              <th className="p-4 font-medium">Product</th>
              <th className="p-4 font-medium">Category</th>
              <th className="p-4 font-medium">Price</th>
              <th className="p-4 font-medium">Variants</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-line last:border-0">
                <td className="p-4">
                  <p>{p.name}</p>
                  <p className="text-xs text-muted mt-1">{p.slug}</p>
                </td>
                <td className="p-4 text-muted">{p.category.name}</td>
                <td className="p-4">{formatPrice(Number(p.basePrice))}</td>
                <td className="p-4 text-muted">{p._count.variants}</td>
                <td className="p-4">
                  <span className={`text-xs uppercase tracking-[0.06em] ${p.isActive ? "text-[#3f6a4a]" : "text-muted"}`}>
                    {p.isActive ? "Active" : "Inactive"}
                  </span>
                  {p.isNew && <span className="ml-2 text-xs uppercase tracking-[0.06em] text-muted">New</span>}
                </td>
                <td className="p-4">
                  <Link href={`/admin/products/${p.id}`} className="underline underline-offset-4 text-xs tracking-[0.08em] uppercase">Edit</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
