"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

type Option = { name: string; slug: string };

export function ShopFilters({
  categories,
  collections,
  sizes,
  colors,
  current,
}: {
  categories: Option[];
  collections: Option[];
  sizes: string[];
  colors: string[];
  current: {
    q: string; category: string; collection: string; size: string; color: string;
    sort: string; inStock: boolean; minPrice: string; maxPrice: string;
  };
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const [q, setQ] = useState(current.q);
  const [open, setOpen] = useState(false);
  const [, startTransition] = useTransition();

  function update(next: Record<string, string | null>) {
    const params = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v === null || v === "" || v === "0") params.delete(k);
      else params.set(k, v);
    }
    startTransition(() => router.push(`/shop?${params.toString()}`));
  }

  function clearAll() {
    setQ("");
    startTransition(() => router.push("/shop"));
  }

  const hasFilters = !!(current.q || current.category || current.collection || current.size || current.color || current.minPrice || current.maxPrice || current.inStock);

  return (
    <div className="border-b border-line pb-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <form
          className="relative w-full lg:max-w-sm"
          onSubmit={(e) => { e.preventDefault(); update({ q }); }}
        >
          <Search className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" strokeWidth={1.2} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search pieces..."
            className="w-full border-b border-line bg-transparent py-3 pl-7 pr-4 text-sm outline-none focus:border-foreground placeholder:text-[#9a958f]"
            aria-label="Search products"
          />
        </form>
        <div className="flex items-center gap-4 justify-between">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center gap-2 text-[11px] tracking-[0.14em] uppercase text-foreground"
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={1.2} />
            Filters
          </button>
          <div className="flex items-center gap-4">
            {hasFilters && (
              <button type="button" onClick={clearAll} className="inline-flex items-center gap-1 text-[11px] tracking-[0.1em] uppercase text-muted hover:text-foreground">
                <X className="h-3.5 w-3.5" /> Clear
              </button>
            )}
            <label className="flex items-center gap-2 text-[11px] tracking-[0.1em] uppercase text-muted">
              <span className="hidden sm:inline">Sort</span>
              <select
                value={current.sort}
                onChange={(e) => update({ sort: e.target.value })}
                className="bg-transparent text-foreground text-[11px] tracking-[0.08em] uppercase border-b border-line py-1 outline-none pr-2"
              >
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Name</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {open && (
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6 pt-6 border-t border-line">
          <label className="block">
            <span className="label">Category</span>
            <select className="input-field" value={current.category} onChange={(e) => update({ category: e.target.value })}>
              <option value="">All categories</option>
              {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="label">Collection</span>
            <select className="input-field" value={current.collection} onChange={(e) => update({ collection: e.target.value })}>
              <option value="">All collections</option>
              {collections.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="label">Size</span>
            <select className="input-field" value={current.size} onChange={(e) => update({ size: e.target.value })}>
              <option value="">All sizes</option>
              {sizes.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="label">Color</span>
            <select className="input-field" value={current.color} onChange={(e) => update({ color: e.target.value })}>
              <option value="">All colors</option>
              {colors.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="label">Min price</span>
            <input className="input-field" type="number" min="0" placeholder="0" value={current.minPrice}
              onChange={(e) => update({ minPrice: e.target.value })} />
          </label>
          <label className="block">
            <span className="label">Max price</span>
            <input className="input-field" type="number" min="0" placeholder="500" value={current.maxPrice}
              onChange={(e) => update({ maxPrice: e.target.value })} />
          </label>
          <label className="flex items-center gap-3 text-sm col-span-2 md:col-span-1 self-end pb-3">
            <input type="checkbox" checked={current.inStock} onChange={(e) => update({ inStock: e.target.checked ? "1" : null })}
              className="h-4 w-4 accent-[#141414]" />
            <span className="text-[11px] tracking-[0.1em] uppercase text-muted">In stock only</span>
          </label>
        </div>
      )}
    </div>
  );
}
