import Image from "next/image";
import { Container } from "@/components/ui/container";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="pb-16 md:pb-24">
      <div className="border-b border-line">
        <Container className="py-12 md:py-18">
          <p className="label mb-4">About</p>
          <h1 className="editorial-title text-5xl md:text-7xl max-w-4xl">A study in modern elegance.</h1>
        </Container>
      </div>

      <div className="grid md:grid-cols-2 border-b border-line">
        <div className="relative min-h-[50vh] bg-[#ddd7cd]">
          <Image src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&h=1500&q=80" alt="Minimal clothing rack" fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover" />
        </div>
        <div className="flex items-center px-8 py-16 md:px-16 lg:px-24">
          <div className="max-w-md">
            <p className="label mb-5">The project</p>
            <h2 className="font-serif text-3xl md:text-4xl tracking-[-0.02em] mb-6">Built as a real product, not a mockup.</h2>
            <div className="space-y-5 text-sm leading-7 text-muted">
              <p>
                AUREL STUDIO is a portfolio demonstration of a premium women&apos;s fashion e-commerce experience. It was designed and built end-to-end to showcase full-stack product thinking — from brand expression to checkout to operations.
              </p>
              <p>
                The project combines a refined storefront with real commerce mechanics: catalog management, inventory by SKU, promo codes, server-calculated pricing, Stripe test checkout, webhook confirmation, and an admin back office.
              </p>
              <p>
                This is a demo store. No real payments are processed and no real goods are sold.
              </p>
            </div>
          </div>
        </div>
      </div>

      <Container className="py-16 md:py-24">
        <div className="grid gap-12 md:grid-cols-3">
          {[
            { title: "Craft", text: "Clean architecture, typed end-to-end, and business logic that mirrors real store requirements." },
            { title: "Clarity", text: "A calm, editorial interface where product and content lead — never decoration for its own sake." },
            { title: "Care", text: "Thoughtful details: stock safety, idempotent payments, server-side totals, and accessible interactions." },
          ].map((item) => (
            <div key={item.title} className="border-t border-line pt-6">
              <h3 className="font-serif text-3xl mb-3">{item.title}</h3>
              <p className="text-sm leading-7 text-muted">{item.text}</p>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}
