import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { SignOutButton } from "@/components/store/sign-out-button";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My Account" };

export default async function AccountPage() {
  const session = await auth().catch(() => null);
  if (!session?.user) redirect("/account/login");

  const recentOrders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 3,
  }).catch(() => []);

  return (
    <div className="pb-16 md:pb-24">
      <div className="border-b border-line">
        <Container className="py-12 md:py-16">
          <p className="label mb-4">Account</p>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h1 className="editorial-title text-5xl md:text-6xl">Welcome, {session.user.name?.split(" ")[0] || "there"}.</h1>
            <SignOutButton />
          </div>
        </Container>
      </div>
      <Container className="pt-10">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="border border-line bg-[#fcfbf8] p-6">
              <p className="label mb-4">Profile</p>
              <p className="text-base">{session.user.name}</p>
              <p className="text-sm text-muted mt-1">{session.user.email}</p>
              <p className="text-xs text-muted mt-4 tracking-[0.08em] uppercase">Role: {session.user.role.toLowerCase()}</p>
              {session.user.role === "ADMIN" && (
                <Link href="/admin" className="btn-secondary mt-6 w-full">Open admin panel</Link>
              )}
            </div>
          </div>
          <div className="md:col-span-8">
            <div className="flex items-end justify-between gap-4 mb-6">
              <h2 className="font-serif text-3xl">Recent orders</h2>
              <Link href="/account/orders" className="link-underline text-xs tracking-[0.14em] uppercase">View all</Link>
            </div>
            {recentOrders.length === 0 ? (
              <div className="border border-line p-8 text-center">
                <p className="text-sm text-muted mb-4">You haven&apos;t placed any orders yet.</p>
                <Link href="/shop" className="btn-primary">Start shopping</Link>
              </div>
            ) : (
              <div className="divide-y divide-line border-y border-line">
                {recentOrders.map((order) => (
                  <Link key={order.id} href={`/account/orders/${order.number}`} className="flex items-center justify-between gap-4 py-5 hover:bg-[#fcfbf8] transition-colors">
                    <div>
                      <p className="text-sm">{order.number}</p>
                      <p className="text-xs text-muted mt-1">{new Date(order.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm">${Number(order.total).toFixed(2)}</p>
                      <p className="text-xs text-muted mt-1 uppercase tracking-[0.08em]">{order.paymentStatus.toLowerCase()}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
