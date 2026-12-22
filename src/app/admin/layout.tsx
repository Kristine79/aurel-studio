import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Container } from "@/components/ui/container";

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/inventory", label: "Inventory" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/discounts", label: "Discounts" },
  { href: "/admin/analytics", label: "Analytics" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth().catch(() => null);
  if (!session?.user || session.user.role !== "ADMIN") redirect("/account/login?callbackUrl=/admin");

  return (
    <div className="pb-16 md:pb-24">
      <div className="border-b border-line bg-[#efebe5]">
        <Container className="py-8 md:py-10">
          <p className="label mb-3">Administration</p>
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <h1 className="font-serif text-4xl md:text-5xl tracking-[-0.02em]">AUREL Admin</h1>
            <Link href="/" className="text-xs tracking-[0.14em] uppercase text-muted underline underline-offset-4">View store</Link>
          </div>
          <nav className="mt-8 flex gap-5 overflow-x-auto pb-1" aria-label="Admin">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} className="text-[11px] tracking-[0.14em] uppercase text-muted hover:text-foreground whitespace-nowrap">
                {item.label}
              </Link>
            ))}
          </nav>
        </Container>
      </div>
      <Container className="pt-8 md:pt-10">{children}</Container>
    </div>
  );
}
