"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Heart } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { addToCartAction, toggleWishlistAction } from "@/app/actions/shop";

type Variant = {
  id: string;
  sku: string;
  size: string;
  color: string;
  colorHex?: string | null;
  price: number;
  stock: number;
};

export function ProductPurchase({
  product,
  variants,
}: {
  product: { id: string; name: string; slug: string };
  variants: Variant[];
}) {
  const router = useRouter();
  const colors = useMemo(() => {
    const seen = new Set<string>();
    return variants.filter((v) => { if (seen.has(v.color)) return false; seen.add(v.color); return true; });
  }, [variants]);
  const sizes = useMemo(() => {
    const seen = new Set<string>();
    return variants.filter((v) => { if (seen.has(v.size)) return false; seen.add(v.size); return true; }).map((v) => v.size);
  }, [variants]);

  const [color, setColor] = useState(colors[0]?.color ?? "");
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [pending, startTransition] = useTransition();
  const [wishPending, startWish] = useTransition();

  const selected = variants.find((v) => v.color === color && v.size === size) || null;
  const availableForColor = (s: string) => {
    const v = variants.find((x) => x.color === color && x.size === s);
    return v ? v.stock : 0;
  };
  const maxQty = selected ? Math.min(10, selected.stock) : 10;

  function onAdd() {
    if (!size) { toast.error("Please select a size."); return; }
    if (!selected) { toast.error("This combination is unavailable."); return; }
    if (selected.stock < 1) { toast.error("This item is currently out of stock."); return; }
    startTransition(async () => {
      const res = await addToCartAction({ productId: product.id, variantId: selected.id, quantity: qty });
      if (res?.error) { toast.error(res.error); return; }
      toast.success("Added to your bag.");
      router.refresh();
    });
  }

  function onWish() {
    startWish(async () => {
      const res = await toggleWishlistAction(product.id);
      if (res?.error) { toast.error(res.error); return; }
      if (res?.added) toast.success("Saved to wishlist.");
      else toast.success("Removed from wishlist.");
      router.refresh();
    });
  }

  return (
    <div>
      {/* Color */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="label mb-0">Color</p>
          <p className="text-xs text-muted">{color}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {colors.map((c) => (
            <button
              key={c.color}
              type="button"
              onClick={() => { setColor(c.color); setSize(""); }}
              className={`h-8 w-8 rounded-full border transition-all ${color === c.color ? "ring-1 ring-[#141414] ring-offset-2 ring-offset-[#f8f6f2]" : "border-[#cfc9bf]"}`}
              style={{ backgroundColor: c.colorHex || "#ddd" }}
              aria-label={c.color}
              title={c.color}
            />
          ))}
        </div>
      </div>

      {/* Size */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-3">
          <p className="label mb-0">Size</p>
          <LinkLikeSizeGuide />
        </div>
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => {
            const stock = availableForColor(s);
            const out = stock <= 0;
            const active = size === s;
            return (
              <button
                key={s}
                type="button"
                disabled={out}
                onClick={() => setSize(s)}
                className={`min-w-[52px] px-3 py-3 text-xs tracking-[0.06em] border transition-colors ${
                  active ? "bg-[#141414] text-[#f8f6f2] border-[#141414]" :
                  out ? "border-[#e2ddd5] text-[#b8b2a9] line-through cursor-not-allowed" :
                  "border-line text-foreground hover:border-[#141414]"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stock / price */}
      <div className="mt-6 min-h-5 text-sm">
        {selected ? (
          selected.stock > 0 ? (
            <span className={selected.stock <= 3 ? "text-[#8a5a2b]" : "text-muted"}>
              {selected.stock <= 3 ? `Only ${selected.stock} left in stock` : "In stock"}
            </span>
          ) : (
            <span className="text-muted">Out of stock</span>
          )
        ) : (
          <span className="text-muted">Select a size to see availability</span>
        )}
      </div>

      {/* Qty + add */}
      <div className="mt-8 flex gap-3">
        <div className="flex items-center border border-line">
          <button type="button" className="h-12 w-11 text-lg text-muted hover:text-foreground" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
          <span className="w-10 text-center text-sm">{qty}</span>
          <button type="button" className="h-12 w-11 text-lg text-muted hover:text-foreground" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} aria-label="Increase quantity">+</button>
        </div>
        <button
          type="button"
          onClick={onAdd}
          disabled={pending || (selected ? selected.stock < 1 : false)}
          className="btn-primary flex-1"
        >
          {pending ? "Adding..." : selected ? `Add to bag — ${formatPrice(selected.price * qty)}` : "Add to bag"}
        </button>
        <button
          type="button"
          onClick={onWish}
          disabled={wishPending}
          aria-label="Save to wishlist"
          className="inline-flex h-12 w-12 items-center justify-center border border-line hover:border-[#141414] transition-colors"
        >
          <Heart className="h-[18px] w-[18px]" strokeWidth={1.2} />
        </button>
      </div>

      <p className="mt-5 text-[11px] leading-6 text-muted">
        Complimentary standard delivery on orders over $150.
      </p>
    </div>
  );
}

function LinkLikeSizeGuide() {
  return <span className="text-[11px] tracking-[0.08em] uppercase text-muted underline underline-offset-4">Size guide</span>;
}
