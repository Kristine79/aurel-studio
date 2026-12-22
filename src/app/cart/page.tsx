import Link from "next/link";
import { auth } from "@/lib/auth";
import { getCart, cartSummary } from "@/lib/shop/cart";
import { Container } from "@/components/ui/container";
import { CartItems } from "@/components/store/cart-items";
import { formatPrice } from "@/lib/format";
import { calcShipping } from "@/lib/shop/pricing";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Shopping Bag" };

export default async function CartPage() {
  const session = await auth().catch(() => null);
  const cart = await getCart(session?.user?.id).catch(() => null);
  const { items, subtotal, count } = cartSummary(cart);
  const shippingEstimate = subtotal > 0 ? calcShipping(subtotal, "standard") : 0;

  return (
    <div className="pb-16 md:pb-24">
      <div className="border-b border-line">
        <Container className="py-12 md:py-16">
          <p className="label mb-4">Shopping bag</p>
          <h1 className="editorial-title text-5xl md:text-6xl">Your bag</h1>
        </Container>
      </div>

      <Container className="pt-10">
        {items.length === 0 ? (
          <div className="py-20 text-center border border-line bg-[#fcfbf8]">
            <p className="font-serif text-3xl mb-3">Your bag is empty</p>
            <p className="text-sm text-muted mb-8">Discover pieces designed to last.</p>
            <Link href="/shop" className="btn-primary">Continue shopping</Link>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <p className="text-xs tracking-[0.14em] uppercase text-muted mb-6">{count} {count === 1 ? "item" : "items"}</p>
              <CartItems items={items.map((item) => ({
                id: item.id,
                quantity: item.quantity,
                product: { name: item.product.name, slug: item.product.slug, image: item.product.images[0] || null },
                variant: { id: item.variant.id, size: item.variant.size, color: item.variant.color, price: Number(item.variant.price), stock: item.variant.stock, sku: item.variant.sku },
              }))} />
            </div>
            <div className="lg:col-span-5">
              <div className="border border-line bg-[#fcfbf8] p-6 md:p-8 lg:sticky lg:top-28">
                <h2 className="font-serif text-2xl mb-6">Order summary</h2>
                <div className="space-y-4 text-sm">
                  <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                  <div className="flex justify-between"><span className="text-muted">Shipping estimate</span><span>{shippingEstimate === 0 ? "Complimentary" : formatPrice(shippingEstimate)}</span></div>
                  <div className="flex justify-between"><span className="text-muted">Tax</span><span className="text-muted">Calculated at checkout</span></div>
                </div>
                <div className="mt-6 border-t border-line pt-5 flex justify-between text-base">
                  <span>Estimated total</span>
                  <span>{formatPrice(subtotal + shippingEstimate)}</span>
                </div>
                <p className="mt-3 text-[11px] text-muted leading-6">Shipping and tax are finalized at checkout. Promo codes can be applied at checkout.</p>
                <Link href="/checkout" className="btn-primary w-full mt-8">Proceed to checkout</Link>
                <Link href="/shop" className="btn-secondary w-full mt-3">Continue shopping</Link>
              </div>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
