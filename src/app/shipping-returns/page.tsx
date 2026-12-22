import { Container } from "@/components/ui/container";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Shipping & Returns" };

const sections = [
  {
    title: "Delivery",
    body: [
      "Complimentary standard delivery on orders over $150 (USD).",
      "Standard Delivery: 5–7 business days. Complimentary over $150, otherwise $15 equivalent (see checkout for live calculation).",
      "Express Delivery: 2–3 business days, $25.",
      "Priority Delivery: 1–2 business days, $45.",
      "Orders are processed within 1–2 business days. This is a portfolio demo; no physical shipments are made.",
    ],
  },
  {
    title: "Returns",
    body: [
      "We accept returns within 30 days of delivery for unworn items in original condition with tags attached.",
      "To initiate a return, contact hello@aurelstudio.demo with your order number.",
      "Refunds are issued to the original payment method within 5–10 business days after the return is received.",
    ],
  },
  {
    title: "Exchanges",
    body: [
      "For the best experience, we recommend returning your item and placing a new order for the desired size or color.",
      "Our team is happy to assist with sizing questions before you purchase.",
    ],
  },
  {
    title: "Questions",
    body: [
      "If you have any questions about delivery or returns, please reach out via our contact page. We aim to respond within one business day.",
    ],
  },
];

export default function ShippingReturnsPage() {
  return (
    <div className="pb-16 md:pb-24">
      <div className="border-b border-line">
        <Container className="py-12 md:py-18">
          <p className="label mb-4">Information</p>
          <h1 className="editorial-title text-5xl md:text-7xl">Shipping & Returns</h1>
        </Container>
      </div>
      <Container className="py-14 md:py-20">
        <div className="max-w-3xl space-y-12">
          {sections.map((s) => (
            <section key={s.title} className="border-t border-line pt-8">
              <h2 className="font-serif text-3xl mb-5">{s.title}</h2>
              <div className="space-y-4">
                {s.body.map((p, i) => (
                  <p key={i} className="text-sm leading-7 text-muted">{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </Container>
    </div>
  );
}
