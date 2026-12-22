import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { ProductCard } from "@/components/store/product-card";
import { ShopFilters } from "@/components/store/shop-filters";
import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Shop" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function getParam(sp: Record<string, string | string[] | undefined>, key: string) {
  const v = sp[key];
  return Array.isArray(v) ? v[0] : v;
}

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = getParam(sp, "q")?.trim();
  const category = getParam(sp, "category");
  const collection = getParam(sp, "collection");
  const size = getParam(sp, "size");
  const color = getParam(sp, "color");
  const sort = getParam(sp, "sort") || "newest";
  const minPrice = Number(getParam(sp, "minPrice") || 0) || undefined;
  const maxPrice = Number(getParam(sp, "maxPrice") || 0) || undefined;
  const inStock = getParam(sp, "inStock") === "1";

  const where: Prisma.ProductWhereInput = { isActive: true };
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { category: { name: { contains: q, mode: "insensitive" } } },
    ];
  }
  if (category) where.category = { slug: category };
  if (collection) where.collection = { slug: collection };
  if (minPrice || maxPrice) {
    where.basePrice = {};
    if (minPrice) where.basePrice.gte = minPrice;
    if (maxPrice) where.basePrice.lte = maxPrice;
  }
  if (size || color || inStock) {
    where.variants = { some: { ...(size ? { size } : {}), ...(color ? { color } : {}), ...(inStock ? { stock: { gt: 0 } } : { isActive: true }) } };
  }

  const orderBy =
    sort === "price-asc" ? { basePrice: "asc" as const } :
    sort === "price-desc" ? { basePrice: "desc" as const } :
    sort === "name" ? { name: "asc" as const } :
    { createdAt: "desc" as const };

  let products: Awaited<ReturnType<typeof prisma.product.findMany<{ include: { images: true; category: true; variants: { select: { stock: true; size: true; color: true } } } }>>> = [];
  let categories: Awaited<ReturnType<typeof prisma.category.findMany>> = [];
  let collections: Awaited<ReturnType<typeof prisma.collection.findMany>> = [];
  let sizes: { size: string }[] = [];
  let colors: { color: string }[] = [];

  try {
    [products, categories, collections, sizes, colors] = await Promise.all([
      prisma.product.findMany({
        where,
        include: { images: { orderBy: { position: "asc" }, take: 2 }, category: true, variants: { select: { stock: true, size: true, color: true } } },
        orderBy,
      }),
      prisma.category.findMany({ orderBy: { name: "asc" } }),
      prisma.collection.findMany({ orderBy: { name: "asc" } }),
      prisma.productVariant.findMany({ where: { isActive: true }, select: { size: true }, distinct: ["size"] }),
      prisma.productVariant.findMany({ where: { isActive: true }, select: { color: true }, distinct: ["color"] }),
    ]);
  } catch {
    // DB unavailable (e.g. missing env during first deploy) — render empty catalog.
  }

  const sizeOptions = [...new Set(sizes.map((s) => s.size))].sort((a, b) => {
    const order = ["XS", "S", "M", "L", "XL", "OS"];
    return (order.indexOf(a) === -1 ? 99 : order.indexOf(a)) - (order.indexOf(b) === -1 ? 99 : order.indexOf(b));
  });
  const colorOptions = [...new Set(colors.map((c) => c.color))].sort();

  return (
    <div className="pb-16 md:pb-24">
      <div className="border-b border-line bg-[#efebe5]">
        <Container className="py-12 md:py-18">
          <p className="label mb-4">The Shop</p>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h1 className="editorial-title text-5xl md:text-7xl">All pieces</h1>
            <p className="text-sm text-muted">{products.length} {products.length === 1 ? "piece" : "pieces"}</p>
          </div>
        </Container>
      </div>

      <Container className="pt-8 md:pt-10">
        <ShopFilters
          categories={categories}
          collections={collections}
          sizes={sizeOptions}
          colors={colorOptions}
          current={{
            q: q || "", category: category || "", collection: collection || "",
            size: size || "", color: color || "", sort, inStock,
            minPrice: getParam(sp, "minPrice") || "", maxPrice: getParam(sp, "maxPrice") || "",
          }}
        />

        {products.length === 0 ? (
          <div className="py-24 text-center">
            <p className="font-serif text-3xl mb-3">Nothing found</p>
            <p className="text-sm text-muted">Try adjusting your filters or search term.</p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 md:gap-x-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}
