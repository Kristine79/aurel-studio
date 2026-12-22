import Link from "next/link";
import { SITE_NAME } from "@/lib/constants";

const links = {
  shop: [
    { href: "/shop", label: "Shop All" },
    { href: "/new-arrivals", label: "New Arrivals" },
    { href: "/collections", label: "Collections" },
    { href: "/wishlist", label: "Wishlist" },
  ],
  company: [
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
    { href: "/shipping-returns", label: "Shipping & Returns" },
  ],
  account: [
    { href: "/account", label: "My Account" },
    { href: "/account/orders", label: "Order History" },
    { href: "/cart", label: "Shopping Cart" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-line bg-[#f3f0ea]">
      <div className="container-shell py-14 md:py-20">
        <div className="grid gap-12 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <p className="font-serif text-3xl tracking-[0.08em]">{SITE_NAME}</p>
            <p className="mt-5 max-w-sm text-sm leading-7 text-muted">
              A considered wardrobe for modern women. Designed with clarity, crafted for longevity.
            </p>
            <p className="mt-8 text-xs tracking-[0.14em] uppercase text-muted">
              Portfolio Demo &middot; Built with Next.js
            </p>
          </div>
          <div className="md:col-span-2">
            <p className="label mb-4">Shop</p>
            <ul className="space-y-3">
              {links.shop.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-[#3f3c38] hover:text-foreground transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-2">
            <p className="label mb-4">Company</p>
            <ul className="space-y-3">
              {links.company.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-[#3f3c38] hover:text-foreground transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-3">
            <p className="label mb-4">Account</p>
            <ul className="space-y-3">
              {links.account.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-[#3f3c38] hover:text-foreground transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-4 border-t border-line pt-6 text-xs text-muted md:flex-row md:items-center md:justify-between">
          <p>&copy; {new Date().getFullYear()} {SITE_NAME}. Portfolio demonstration project.</p>
          <p className="tracking-[0.08em]">Prices in USD. No real transactions.</p>
        </div>
      </div>
    </footer>
  );
}
