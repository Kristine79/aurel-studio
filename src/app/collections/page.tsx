import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Collections" };

export default async function CollectionsPage() {
  const collections = await prisma.collection.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { createdAt: "asc" },
  }).catch(() => []);

  return (
    <div className="pb-16 md:pb-24">
      <div className="border-b border-line bg-[#efebe5]">
        <Container className="py-12 md:py-18">
          <p className="label mb-4">Editorial</p>
          <h1 className="editorial-title text-5xl md:text-7xl">Collections</h1>
          <p className="mt-5 max-w-lg text-sm leading-7 text-muted">
            Curated edits that tell a story. Explore the world of AUREL.
          </p>
        </Container>
      </div>
      <Container className="pt-10 md:pt-14">
        <div className="grid gap-10 md:gap-12">
          {collections.map((collection, i) => (
            <Link key={collection.id} href={`/collections/${collection.slug}`} className="group grid md:grid-cols-12 gap-6 items-end border-b border-line pb-10">
              <div className={`relative aspect-[4/5] md:aspect-[5/4] overflow-hidden bg-[#e6e1d9] ${i % 2 === 1 ? "md:col-span-7 md:order-2" : "md:col-span-7"}`}>
                {collection.imageUrl && (
                  <Image src={collection.imageUrl} alt={collection.name} fill sizes="(max-width: 768px) 100vw, 60vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
                )}
              </div>
              <div className={`${i % 2 === 1 ? "md:col-span-5 md:order-1" : "md:col-span-5"} md:pb-6`}>
                <p className="label mb-3">Collection</p>
                <h2 className="editorial-title text-4xl md:text-5xl">{collection.name}</h2>
                <p className="mt-4 text-sm leading-7 text-muted max-w-sm">{collection.description}</p>
                <p className="mt-6 text-[11px] tracking-[0.14em] uppercase text-muted">{collection._count.products} pieces</p>
                <span className="mt-6 inline-block link-underline text-xs tracking-[0.14em] uppercase">Explore collection</span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </div>
  );
}
