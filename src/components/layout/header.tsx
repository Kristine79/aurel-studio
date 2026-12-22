import Link from "next/link";
import { ShoppingBag, Heart, User, Search } from "lucide-react";
import { SITE_NAME } from "@/lib/constants";
import { getCart, cartSummary } from "@/lib/shop/cart";
import { auth } from "@/lib/auth";
import { MobileNav } from "./mobile-nav";

const navLinks = [
  { href: "/new-arrivals", label: "New Arrivals" },
  { href: "/shop", label: "Shop" },
  { href: "/collections", label: "Collections" },
  { href: "/about", label: "About" },
];

export async function Header() {
  const session = await auth().catch(() => null);
  const cart = await getCart(session?.user?.id).catch(() => null);
  const { count } = cartSummary(cart);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-[#f8f6f2]/95 backdrop-blur-sm">
      <div className="container-shell">
        <div className="flex h-16 items-center justify-between gap-4 md:h-20">
          <div className="flex items-center gap-4 md:hidden">
            <MobileNav links={navLinks} />
            <Link href="/shop?focus=search" aria-label="Search" className="text-foreground">
              <Search className="h-[18px] w-[18px]" strokeWidth={1.2} />
            </Link>
          </div>

          <Link
            href="/"
            className="font-serif text-[1.6rem] md:text-3xl tracking-[0.14em] text-foreground"
            aria-label={SITE_NAME}
          >
            {SITE_NAME}
          </Link>

          <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-[11px] tracking-[0.16em] uppercase text-[#3f3c38] hover:text-foreground transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4 md:gap-5">
            <Link href="/shop?focus=search" aria-label="Search" className="hidden md:inline-flex text-foreground hover:text-muted transition-colors">
              <Search className="h-[18px] w-[18px]" strokeWidth={1.2} />
            </Link>
            <Link href="/wishlist" aria-label="Wishlist" className="text-foreground hover:text-muted transition-colors">
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.2} />
            </Link>
            <Link href={session?.user ? "/account" : "/account/login"} aria-label="Account" className="text-foreground hover:text-muted transition-colors">
              <User className="h-[18px] w-[18px]" strokeWidth={1.2} />
            </Link>
            <Link href="/cart" aria-label="Cart" className="relative text-foreground hover:text-muted transition-colors">
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.2} />
              {count > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center bg-[#141414] px-1 text-[9px] leading-none text-[#f8f6f2]">
                  {count}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
