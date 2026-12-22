import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { formatPrice } from "@/lib/format";
import { ProductPurchase } from "@/components/store/product-purchase";
import { ProductCard } from "@/components/store/product-card";
import type { Metadata } from "next";
import Link from "next/link";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await prisma.product.findUnique({ where: { slug }, select: { name: true, description: true, images: { take: 1, orderBy: { position: "asc" } } } }).catch(() => null);
  return p ? { title: p.name, description: p.description.slice(0, 160) } : { title: "Product" };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { position: "asc" } },
      category: true,
      collection: true,
      variants: { where: { isActive: true }, orderBy: [{ color: "asc" }, { size: "asc" }] },
    },
  }).catch(() => null);

  if (!product || !product.isActive) notFound();

  const related = await prisma.product.findMany({
    where: { isActive: true, categoryId: product.categoryId, id: { not: product.id } },
    include: { images: { orderBy: { position: "asc" }, take: 2 }, category: true, variants: { select: { stock: true } } },
    take: 4,
  }).catch(() => []);

  return (
    <div className="pb-16 md:pb-24">
      <Container className="py-6">
        <nav className="flex flex-wrap items-center gap-2 text-[11px] tracking-[0.08em] uppercase text-muted">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-foreground">Shop</Link>
          <span>/</span>
          <Link href={`/shop?category=${product.category.slug}`} className="hover:text-foreground">{product.category.name}</Link>
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </nav>
      </Container>

      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Gallery */}
          <div className="lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-2">
              {product.images.map((image, index) => (
                <div key={image.id} className={`relative overflow-hidden bg-[#ece8e1] ${index === 0 ? "sm:col-span-2 aspect-[4/5]" : "aspect-[3/4]"}`}>
                  <Image
                    src={image.url}
                    alt={image.alt}
                    fill
                    priority={index === 0}
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="lg:col-span-5 lg:pt-4">
            <p className="label mb-3">{product.category.name}</p>
            <h1 className="font-serif text-4xl md:text-5xl tracking-[-0.02em] leading-[1.05]">{product.name}</h1>
            <p className="mt-5 text-lg">{formatPrice(product.basePrice.toString(), product.currency)}</p>

            <div className="mt-8 border-t border-line pt-8">
              <p className="text-sm leading-7 text-muted">{product.description}</p>
            </div>

            <div className="mt-8">
              <ProductPurchase
                product={{ id: product.id, name: product.name, slug: product.slug }}
                variants={product.variants.map((v) => ({
                  id: v.id,
                  sku: v.sku,
                  size: v.size,
                  color: v.color,
                  colorHex: v.colorHex,
                  price: Number(v.price),
                  stock: v.stock,
                }))}
              />
            </div>

            <div className="mt-10 space-y-0 border-t border-line">
              {[
                { label: "Details", content: product.details },
                { label: "Materials", content: product.materials },
                { label: "Care", content: product.care },
              ].filter((s) => s.content).map((section) => (
                <details key={section.label} className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-[11px] tracking-[0.14em] uppercase">
                    {section.label}
                    <span className="text-lg leading-none text-muted group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <p className="pb-6 text-sm leading-7 text-muted whitespace-pre-line">{section.content}</p>
                </details>
              ))}
              <details className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-[11px] tracking-[0.14em] uppercase">
                  Delivery & Returns
                  <span className="text-lg leading-none text-muted group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="pb-6 text-sm leading-7 text-muted">
                  Complimentary standard delivery on orders over $150. Express options available at checkout.
                  Returns accepted within 30 days in original condition. This is a portfolio demo store.
                </p>
              </details>
            </div>
          </div>
        </div>
      </Container>

      {related.length > 0 && (
        <Container className="mt-20 md:mt-28">
          <div className="flex items-end justify-between gap-4 mb-10">
            <h2 className="editorial-title text-4xl md:text-5xl">You may also like</h2>
            <Link href={`/shop?category=${product.category.slug}`} className="link-underline text-xs tracking-[0.14em] uppercase">View more</Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </Container>
      )}
    </div>
  );
}
