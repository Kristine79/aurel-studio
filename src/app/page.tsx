import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProductCard } from "@/components/store/product-card";

export const dynamic = "force-dynamic";

async function getHomeData() {
  const [featured, newArrivals, collections] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true, featured: true },
      include: { images: { orderBy: { position: "asc" }, take: 2 }, category: true, variants: { select: { stock: true } } },
      take: 4,
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      where: { isActive: true, isNew: true },
      include: { images: { orderBy: { position: "asc" }, take: 2 }, category: true, variants: { select: { stock: true } } },
      take: 4,
      orderBy: { createdAt: "desc" },
    }),
    prisma.collection.findMany({
      where: { featured: true },
      take: 2,
      orderBy: { createdAt: "asc" },
    }),
  ]);
  return { featured, newArrivals, collections };
}

export default async function HomePage() {
  const { featured, newArrivals, collections } = await getHomeData().catch(() => ({
    featured: [],
    newArrivals: [],
    collections: [],
  }));
  const [primaryCollection, secondaryCollection] = collections;

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[78vh] md:min-h-[88vh] border-b border-line overflow-hidden bg-[#d8d2c8]">
        <Image
          src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1800&h=1200&q=80"
          alt="Woman in minimal elegant outfit"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_30%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#f8f6f2]/75 via-[#f8f6f2]/25 to-transparent" />
        <div className="relative container-shell flex min-h-[78vh] md:min-h-[88vh] items-end pb-14 md:pb-20">
          <div className="max-w-2xl fade-up">
            <p className="label mb-5 text-[#3f3c38]">The Spring Edit</p>
            <h1 className="editorial-title text-5xl sm:text-6xl md:text-7xl lg:text-[6.2rem] text-foreground">
              Quiet confidence,
              <br />
              beautifully worn.
            </h1>
            <p className="mt-7 max-w-md text-sm md:text-base leading-7 text-[#3f3c38]">
              A considered collection of modern essentials. Designed to last, made to be lived in.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/shop" className="btn-primary">Shop the Collection</Link>
              <Link href="/new-arrivals" className="btn-secondary">New Arrivals</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Brand statement */}
      <section className="border-b border-line">
        <Container className="py-16 md:py-24">
          <div className="grid gap-10 md:grid-cols-12 md:items-end">
            <p className="label md:col-span-3">Aurel Studio</p>
            <p className="editorial-title text-3xl sm:text-4xl md:col-span-9 md:text-5xl lg:text-6xl leading-[1.05]">
              Clothing for women who value <span className="text-muted">form, feeling,</span> and the beauty of less.
            </p>
          </div>
        </Container>
      </section>

      {/* Featured */}
      <section className="border-b border-line">
        <Container className="py-16 md:py-24">
          <SectionHeading
            eyebrow="Selected pieces"
            title="The essentials"
            description="Timeless silhouettes, natural fabrics, and a palette that endures."
            actionHref="/shop"
            actionLabel="Shop all"
          />
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </Container>
      </section>

      {/* Collection feature */}
      {primaryCollection && (
        <section className="border-b border-line">
          <div className="grid md:grid-cols-2 min-h-[70vh]">
            <div className="relative min-h-[55vh] md:min-h-full bg-[#ddd7cd]">
              <Image
                src={primaryCollection.imageUrl || "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&h=1500&q=80"}
                alt={primaryCollection.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="flex items-center bg-[#efebe5] px-8 py-16 md:px-16 lg:px-24">
              <div className="max-w-md">
                <p className="label mb-5">Collection</p>
                <h2 className="editorial-title text-4xl md:text-5xl lg:text-6xl">{primaryCollection.name}</h2>
                <p className="mt-6 text-sm md:text-base leading-7 text-muted">
                  {primaryCollection.description}
                </p>
                <Link href={`/collections/${primaryCollection.slug}`} className="btn-primary mt-10 inline-flex">
                  Explore the collection
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* New arrivals */}
      <section className="border-b border-line">
        <Container className="py-16 md:py-24">
          <SectionHeading
            eyebrow="Just in"
            title="New arrivals"
            description="Fresh silhouettes for the season ahead."
            actionHref="/new-arrivals"
            actionLabel="View all"
          />
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {(newArrivals.length > 0 ? newArrivals : featured).slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </Container>
      </section>

      {/* Values */}
      <section className="border-b border-line bg-[#f3f0ea]">
        <Container className="py-16 md:py-20">
          <div className="grid gap-10 md:grid-cols-3 md:gap-12">
            {[
              { title: "Considered design", text: "Every piece is designed with intention — clean lines, honest materials, lasting form." },
              { title: "Natural quality", text: "We favour natural fibres and thoughtful construction that feels as good as it looks." },
              { title: "Conscious pace", text: "Fewer, better pieces. A wardrobe built to be worn season after season." },
            ].map((v) => (
              <div key={v.title} className="border-t border-[#cfc9bf] pt-6">
                <h3 className="font-serif text-2xl tracking-[-0.01em] mb-3">{v.title}</h3>
                <p className="text-sm leading-7 text-muted">{v.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Secondary collection / editorial */}
      <section>
        <div className="grid md:grid-cols-2 min-h-[60vh]">
          <div className="flex items-center px-8 py-16 md:px-16 lg:px-24 order-2 md:order-1">
            <div className="max-w-md">
              <p className="label mb-5">The Atelier</p>
              <h2 className="editorial-title text-4xl md:text-5xl lg:text-6xl">Made for the way you live.</h2>
              <p className="mt-6 text-sm md:text-base leading-7 text-muted">
                AUREL STUDIO is a portfolio demonstration of a premium fashion e-commerce experience — from storefront to checkout to operations.
              </p>
              <Link href="/about" className="btn-secondary mt-10 inline-flex">
                About the project
              </Link>
            </div>
          </div>
          <div className="relative min-h-[50vh] md:min-h-full bg-[#ddd7cd] order-1 md:order-2">
            <Image
              src={secondaryCollection?.imageUrl || "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&h=1500&q=80"}
              alt="Editorial fashion"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>
    </>
  );
}
