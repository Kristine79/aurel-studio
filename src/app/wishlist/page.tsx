import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { ProductCard } from "@/components/store/product-card";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  const session = await auth().catch(() => null);

  if (!session?.user?.id) {
    return (
      <div className="pb-16 md:pb-24">
        <div className="border-b border-line">
          <Container className="py-12 md:py-16">
            <p className="label mb-4">Wishlist</p>
            <h1 className="editorial-title text-5xl md:text-6xl">Saved pieces</h1>
          </Container>
        </div>
        <Container className="py-20 text-center">
          <p className="font-serif text-3xl mb-3">Sign in to view your wishlist</p>
          <p className="text-sm text-muted mb-8">Save your favourite pieces and return to them anytime.</p>
          <Link href="/account/login?callbackUrl=/wishlist" className="btn-primary">Sign in</Link>
        </Container>
      </div>
    );
  }

  const items = await prisma.wishlistItem.findMany({
    where: { userId: session.user.id },
    include: {
      product: { include: { images: { orderBy: { position: "asc" }, take: 2 }, category: true, variants: { select: { stock: true } } } },
    },
    orderBy: { createdAt: "desc" },
  }).catch(() => []);

  return (
    <div className="pb-16 md:pb-24">
      <div className="border-b border-line">
        <Container className="py-12 md:py-16">
          <p className="label mb-4">Wishlist</p>
          <h1 className="editorial-title text-5xl md:text-6xl">Saved pieces</h1>
        </Container>
      </div>
      <Container className="pt-10">
        {items.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-serif text-3xl mb-3">No saved pieces yet</p>
            <p className="text-sm text-muted mb-8">Your favourite pieces will appear here.</p>
            <Link href="/shop" className="btn-primary">Discover the collection</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 md:gap-x-6">
            {items.map((item) => <ProductCard key={item.id} product={item.product} />)}
          </div>
        )}
      </Container>
    </div>
  );
}
