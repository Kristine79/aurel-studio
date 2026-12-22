"use client";

import Image from "next/image";
import Link from "next/link";
import { useTransition } from "react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/format";
import { removeCartItemAction, updateCartItemAction } from "@/app/actions/shop";
import { useRouter } from "next/navigation";

type CartItemView = {
  id: string;
  quantity: number;
  product: { name: string; slug: string; image: { url: string; alt: string } | null };
  variant: { id: string; size: string; color: string; price: number; stock: number; sku: string };
};

export function CartItems({ items }: { items: CartItemView[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => <CartRow key={item.id} item={item} />)}
    </div>
  );
}

function CartRow({ item }: { item: CartItemView }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function update(quantity: number) {
    startTransition(async () => {
      const res = await updateCartItemAction({ itemId: item.id, quantity });
      if (res?.error) toast.error(res.error);
      router.refresh();
    });
  }

  function remove() {
    startTransition(async () => {
      const res = await removeCartItemAction(item.id);
      if (res?.error) toast.error(res.error);
      router.refresh();
    });
  }

  return (
    <div className="flex gap-4 py-6 md:gap-6">
      <Link href={`/product/${item.product.slug}`} className="relative h-36 w-28 md:h-44 md:w-36 shrink-0 bg-[#ece8e1] overflow-hidden">
        {item.product.image && (
          <Image src={item.product.image.url} alt={item.product.image.alt} fill sizes="144px" className="object-cover" />
        )}
      </Link>
      <div className="flex flex-1 flex-col justify-between gap-4">
        <div className="flex justify-between gap-4">
          <div>
            <Link href={`/product/${item.product.slug}`} className="text-sm md:text-base hover:underline underline-offset-4">
              {item.product.name}
            </Link>
            <p className="mt-2 text-xs text-muted">{item.variant.color} / {item.variant.size}</p>
            <p className="mt-1 text-[11px] text-muted">SKU: {item.variant.sku}</p>
          </div>
          <p className="text-sm whitespace-nowrap">{formatPrice(item.variant.price * item.quantity)}</p>
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center border border-line">
            <button type="button" disabled={pending} className="h-9 w-9 text-muted hover:text-foreground disabled:opacity-40" onClick={() => update(item.quantity - 1)} aria-label="Decrease">−</button>
            <span className="w-8 text-center text-xs">{item.quantity}</span>
            <button type="button" disabled={pending || item.quantity >= item.variant.stock} className="h-9 w-9 text-muted hover:text-foreground disabled:opacity-40" onClick={() => update(item.quantity + 1)} aria-label="Increase">+</button>
          </div>
          <button type="button" disabled={pending} onClick={remove} className="text-[11px] tracking-[0.1em] uppercase text-muted underline underline-offset-4 hover:text-foreground disabled:opacity-40">
            Remove
          </button>
        </div>
        {item.variant.stock <= 3 && item.variant.stock > 0 && (
          <p className="text-[11px] text-[#8a5a2b]">Only {item.variant.stock} left</p>
        )}
      </div>
    </div>
  );
}
