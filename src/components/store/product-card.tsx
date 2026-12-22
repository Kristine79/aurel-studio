import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";

export type ProductCardData = {
  name: string;
  slug: string;
  basePrice: number | string | { toString(): string };
  currency?: string;
  isNew?: boolean;
  category?: { name: string } | null;
  images: { url: string; alt: string }[];
  variants?: { stock: number }[];
};

export function ProductCard({ product }: { product: ProductCardData }) {
  const image = product.images[0];
  const totalStock = product.variants?.reduce((s, v) => s + v.stock, 0) ?? 1;
  const soldOut = totalStock <= 0;

  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#ece8e1]">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted">No image</div>
        )}
        <div className="absolute left-3 top-3 flex flex-col gap-2">
          {product.isNew && (
            <span className="bg-[#f8f6f2] px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase text-foreground">
              New
            </span>
          )}
          {soldOut && (
            <span className="bg-[#141414] px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase text-[#f8f6f2]">
              Sold out
            </span>
          )}
        </div>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          {product.category?.name && (
            <p className="text-[10px] tracking-[0.14em] uppercase text-muted mb-1.5">{product.category.name}</p>
          )}
          <h3 className="text-sm text-foreground tracking-[0.01em]">{product.name}</h3>
        </div>
        <p className="text-sm text-foreground whitespace-nowrap">{formatPrice(product.basePrice, product.currency ?? "USD")}</p>
      </div>
    </Link>
  );
}
