import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { ProductCard } from "@/components/store/product-card";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "New Arrivals" };

export default async function NewArrivalsPage() {
  const products = await prisma.product.findMany({
    where: { isActive: true, isNew: true },
    include: { images: { orderBy: { position: "asc" }, take: 2 }, category: true, variants: { select: { stock: true } } },
    orderBy: { createdAt: "desc" },
  }).catch(() => []);

  return (
    <div className="pb-16 md:pb-24">
      <div className="border-b border-line bg-[#efebe5]">
        <Container className="py-12 md:py-18">
          <p className="label mb-4">Just in</p>
          <h1 className="editorial-title text-5xl md:text-7xl">New arrivals</h1>
          <p className="mt-5 max-w-lg text-sm leading-7 text-muted">
            The latest additions to the AUREL collection — fresh silhouettes for the season ahead.
          </p>
        </Container>
      </div>
      <Container className="pt-10">
        {products.length === 0 ? (
          <p className="py-20 text-center text-muted">No new arrivals at the moment. Please check back soon.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 md:gap-x-6">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </Container>
    </div>
  );
}
