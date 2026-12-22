"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/account";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) {
      toast.error("Invalid email or password.");
      return;
    }
    toast.success("Welcome back.");
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div>
      <form onSubmit={onSubmit} className="space-y-5">
        <label className="block">
          <span className="label">Email</span>
          <input className="input-field" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block">
          <span className="label">Password</span>
          <input className="input-field" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Don&apos;t have an account?{" "}
        <Link href={`/account/register?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="text-foreground underline underline-offset-4">Create one</Link>
      </p>
      <div className="mt-10 border-t border-line pt-6 text-xs text-muted leading-6">
        <p className="label mb-2">Demo accounts</p>
        <p>Admin: admin@aurelstudio.com / Admin123!</p>
        <p>Customer: claire@example.com / Customer123!</p>
      </div>
    </div>
  );
}
