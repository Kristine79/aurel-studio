"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

type LinkItem = { href: string; label: string };

export function MobileNav({ links }: { links: LinkItem[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="text-foreground"
      >
        <Menu className="h-5 w-5" strokeWidth={1.2} />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 bg-[#f8f6f2]">
          <div className="container-shell flex h-16 items-center justify-between border-b border-line">
            <span className="font-serif text-2xl tracking-[0.14em]">AUREL</span>
            <button type="button" aria-label="Close menu" onClick={() => setOpen(false)}>
              <X className="h-5 w-5" strokeWidth={1.2} />
            </button>
          </div>
          <nav className="container-shell py-10">
            <ul className="space-y-6">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="font-serif text-4xl tracking-[-0.02em] text-foreground"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <li className="pt-6 border-t border-line">
                <Link href="/shipping-returns" onClick={() => setOpen(false)} className="text-sm tracking-[0.1em] uppercase text-muted">
                  Shipping & Returns
                </Link>
              </li>
              <li>
                <Link href="/contact" onClick={() => setOpen(false)} className="text-sm tracking-[0.1em] uppercase text-muted">
                  Contact
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </>
  );
}
