"use client";

import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/format";
import { SHIPPING_OPTIONS } from "@/lib/constants";
import { calcOrderTotals } from "@/lib/shop/pricing";
import { createCheckoutSessionAction, validatePromoAction } from "@/app/actions/checkout";

type Item = {
  id: string;
  quantity: number;
  productName: string;
  productSlug: string;
  image: string | null;
  variantName: string;
  price: number;
  stock: number;
};

export function CheckoutForm({
  defaultEmail,
  defaultName,
  items,
  subtotal,
}: {
  defaultEmail: string;
  defaultName: string;
  items: Item[];
  subtotal: number;
}) {
  const [pending, startTransition] = useTransition();
  const [promoPending, startPromo] = useTransition();
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express" | "priority">("standard");
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; type: "PERCENT" | "FIXED"; value: number; minSubtotal?: number | null } | null>(null);
  const [form, setForm] = useState({
    email: defaultEmail,
    fullName: defaultName,
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "United States",
    notes: "",
  });

  const totals = useMemo(() => calcOrderTotals({
    items: items.map((i) => ({ unitPrice: i.price, quantity: i.quantity })),
    shippingMethod,
    discount: appliedPromo,
  }), [items, shippingMethod, appliedPromo]);

  function setField(name: string, value: string) {
    setForm((f) => ({ ...f, [name]: value }));
  }

  function applyPromo() {
    if (!promoCode.trim()) return;
    startPromo(async () => {
      const res = await validatePromoAction(promoCode.trim(), subtotal);
      if (res.error) { toast.error(res.error); setAppliedPromo(null); return; }
      if (res.discount) {
        setAppliedPromo(res.discount);
        toast.success(`Promo code ${res.discount.code} applied.`);
      }
    });
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createCheckoutSessionAction({
        ...form,
        shippingMethod,
        promoCode: appliedPromo?.code || "",
      });
      if (res?.error) {
        toast.error(res.error);
        return;
      }
      if (res?.url) {
        window.location.href = res.url;
      }
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-7 space-y-10">
        <section>
          <h2 className="font-serif text-3xl mb-6">Contact</h2>
          <div className="grid gap-4">
            <label className="block">
              <span className="label">Email address *</span>
              <input className="input-field" type="email" required value={form.email} onChange={(e) => setField("email", e.target.value)} placeholder="you@example.com" />
            </label>
          </div>
        </section>

        <section className="border-t border-line pt-10">
          <h2 className="font-serif text-3xl mb-6">Shipping address</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="label">Full name *</span>
              <input className="input-field" required value={form.fullName} onChange={(e) => setField("fullName", e.target.value)} />
            </label>
            <label className="block sm:col-span-2">
              <span className="label">Phone</span>
              <input className="input-field" value={form.phone} onChange={(e) => setField("phone", e.target.value)} />
            </label>
            <label className="block sm:col-span-2">
              <span className="label">Address line 1 *</span>
              <input className="input-field" required value={form.line1} onChange={(e) => setField("line1", e.target.value)} />
            </label>
            <label className="block sm:col-span-2">
              <span className="label">Address line 2</span>
              <input className="input-field" value={form.line2} onChange={(e) => setField("line2", e.target.value)} />
            </label>
            <label className="block">
              <span className="label">City *</span>
              <input className="input-field" required value={form.city} onChange={(e) => setField("city", e.target.value)} />
            </label>
            <label className="block">
              <span className="label">State / Province</span>
              <input className="input-field" value={form.state} onChange={(e) => setField("state", e.target.value)} />
            </label>
            <label className="block">
              <span className="label">Postal code *</span>
              <input className="input-field" required value={form.postalCode} onChange={(e) => setField("postalCode", e.target.value)} />
            </label>
            <label className="block">
              <span className="label">Country *</span>
              <input className="input-field" required value={form.country} onChange={(e) => setField("country", e.target.value)} />
            </label>
          </div>
        </section>

        <section className="border-t border-line pt-10">
          <h2 className="font-serif text-3xl mb-6">Shipping method</h2>
          <div className="space-y-3">
            {SHIPPING_OPTIONS.map((option) => {
              const isFree = "minSubtotalForFree" in option && option.minSubtotalForFree !== undefined && subtotal - totals.discountTotal >= option.minSubtotalForFree;
              const price = isFree ? 0 : option.price;
              return (
                <label key={option.id} className={`flex items-start justify-between gap-4 border p-4 cursor-pointer transition-colors ${shippingMethod === option.id ? "border-[#141414] bg-[#fcfbf8]" : "border-line"}`}>
                  <div className="flex items-start gap-3">
                    <input type="radio" name="shippingMethod" value={option.id} checked={shippingMethod === option.id} onChange={() => setShippingMethod(option.id)} className="mt-1 accent-[#141414]" />
                    <div>
                      <p className="text-sm">{option.name}</p>
                      <p className="text-xs text-muted mt-1">{option.description}</p>
                    </div>
                  </div>
                  <p className="text-sm whitespace-nowrap">{price === 0 ? "Complimentary" : formatPrice(price)}</p>
                </label>
              );
            })}
          </div>
        </section>

        <section className="border-t border-line pt-10">
          <h2 className="font-serif text-3xl mb-6">Order notes</h2>
          <textarea className="input-field min-h-[100px] py-3" value={form.notes} onChange={(e) => setField("notes", e.target.value)} placeholder="Optional delivery note" />
        </section>
      </div>

      <div className="lg:col-span-5">
        <div className="border border-line bg-[#fcfbf8] p-6 md:p-8 lg:sticky lg:top-28">
          <h2 className="font-serif text-2xl mb-6">Your order</h2>
          <div className="space-y-5 max-h-[360px] overflow-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-4 text-sm">
                <div>
                  <p className="text-foreground">{item.productName}</p>
                  <p className="text-xs text-muted mt-1">{item.variantName} &middot; Qty {item.quantity}</p>
                </div>
                <p className="whitespace-nowrap">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-line pt-5">
            <label className="label">Promo code</label>
            <div className="flex gap-2">
              <input className="input-field" value={promoCode} onChange={(e) => setPromoCode(e.target.value.toUpperCase())} placeholder="ENTER CODE" />
              <button type="button" onClick={applyPromo} disabled={promoPending || !promoCode.trim()} className="btn-secondary !px-4 !min-h-[48px] disabled:opacity-50">
                {promoPending ? "..." : "Apply"}
              </button>
            </div>
            {appliedPromo && (
              <p className="mt-2 text-xs text-[#3f6a4a]">Applied: {appliedPromo.code}</p>
            )}
          </div>

          <div className="mt-6 border-t border-line pt-5 space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatPrice(totals.subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted">Discount</span><span>{totals.discountTotal > 0 ? `- ${formatPrice(totals.discountTotal)}` : "—"}</span></div>
            <div className="flex justify-between"><span className="text-muted">Shipping</span><span>{totals.shippingTotal === 0 ? "Complimentary" : formatPrice(totals.shippingTotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted">Estimated tax</span><span>{formatPrice(totals.taxTotal)}</span></div>
          </div>
          <div className="mt-5 border-t border-line pt-5 flex justify-between text-base">
            <span>Total</span>
            <span>{formatPrice(totals.total)}</span>
          </div>

          <button type="submit" disabled={pending} className="btn-primary w-full mt-8">
            {pending ? "Redirecting to payment..." : "Continue to payment"}
          </button>
          <p className="mt-4 text-[11px] leading-6 text-muted text-center">
            You will be redirected to Stripe Checkout (test mode). No real payment is taken.
          </p>
        </div>
      </div>
    </form>
  );
}
