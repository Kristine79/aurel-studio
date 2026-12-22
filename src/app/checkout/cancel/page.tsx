import Link from "next/link";
import { Container } from "@/components/ui/container";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Checkout Cancelled" };

export default function CheckoutCancelPage() {
  return (
    <div className="pb-16 md:pb-24">
      <Container className="py-20 md:py-28">
        <div className="mx-auto max-w-xl text-center">
          <p className="label mb-4">Checkout</p>
          <h1 className="editorial-title text-5xl md:text-6xl mb-6">Your payment was cancelled.</h1>
          <p className="text-sm leading-7 text-muted mb-10">
            Your bag has been saved. You can review your items and try again when you’re ready.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/cart" className="btn-primary">Return to bag</Link>
            <Link href="/shop" className="btn-secondary">Continue shopping</Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
