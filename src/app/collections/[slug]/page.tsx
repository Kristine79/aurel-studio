import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { ProductCard } from "@/components/store/product-card";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await prisma.collection.findUnique({ where: { slug }, select: { name: true, description: true } }).catch(() => null);
  return c ? { title: c.name, description: c.description || undefined } : { title: "Collection" };
}

export default async function CollectionDetailPage({ params }: Props) {
  const { slug } = await params;
  const collection = await prisma.collection.findUnique({
    where: { slug },
    include: {
      products: {
        where: { isActive: true },
        include: { images: { orderBy: { position: "asc" }, take: 2 }, category: true, variants: { select: { stock: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  }).catch(() => null);

  if (!collection) notFound();

  return (
    <div className="pb-16 md:pb-24">
      <div className="relative min-h-[55vh] md:min-h-[65vh] border-b border-line bg-[#d8d2c8]">
        {collection.heroImageUrl && (
          <Image src={collection.heroImageUrl} alt={collection.name} fill priority sizes="100vw" className="object-cover object-center" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/40 via-transparent to-transparent" />
        <div className="relative container-shell flex min-h-[55vh] md:min-h-[65vh] items-end pb-12 md:pb-16">
          <div className="max-w-2xl text-[#f8f6f2]">
            <p className="label mb-4 text-[#e8e4dd]">Collection</p>
            <h1 className="editorial-title text-5xl md:text-7xl">{collection.name}</h1>
            {collection.description && <p className="mt-5 max-w-lg text-sm md:text-base leading-7 text-[#e8e4dd]/90">{collection.description}</p>}
          </div>
        </div>
      </div>
      <Container className="pt-10 md:pt-14">
        <p className="text-xs tracking-[0.14em] uppercase text-muted mb-8">{collection.products.length} pieces</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 md:gap-x-6">
          {collection.products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </Container>
    </div>
  );
}
