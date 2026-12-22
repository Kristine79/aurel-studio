import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getCart, cartSummary } from "@/lib/shop/cart";
import { Container } from "@/components/ui/container";
import { CheckoutForm } from "@/components/store/checkout-form";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const session = await auth().catch(() => null);
  const cart = await getCart(session?.user?.id).catch(() => null);
  const { items, subtotal } = cartSummary(cart);

  if (items.length === 0) {
    redirect("/cart");
  }

  return (
    <div className="pb-16 md:pb-24">
      <div className="border-b border-line">
        <Container className="py-12 md:py-16">
          <p className="label mb-4">Secure checkout</p>
          <h1 className="editorial-title text-5xl md:text-6xl">Checkout</h1>
        </Container>
      </div>
      <Container className="pt-10">
        <CheckoutForm
          defaultEmail={session?.user?.email ?? ""}
          defaultName={session?.user?.name ?? ""}
          items={items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
            productName: item.product.name,
            productSlug: item.product.slug,
            image: item.product.images[0]?.url ?? null,
            variantName: `${item.variant.color} / ${item.variant.size}`,
            price: Number(item.variant.price),
            stock: item.variant.stock,
          }))}
          subtotal={subtotal}
        />
      </Container>
    </div>
  );
}
