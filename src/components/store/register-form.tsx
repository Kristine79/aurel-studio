"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { registerAction } from "@/app/actions/auth";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/account";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await registerAction({ name, email, password });
    if (res?.error) {
      setLoading(false);
      toast.error(res.error);
      return;
    }
    const signInRes = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (signInRes?.error) {
      toast.success("Account created. Please sign in.");
      router.push("/account/login");
      return;
    }
    toast.success("Account created.");
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div>
      <form onSubmit={onSubmit} className="space-y-5">
        <label className="block">
          <span className="label">Full name</span>
          <input className="input-field" required value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="block">
          <span className="label">Email</span>
          <input className="input-field" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block">
          <span className="label">Password</span>
          <input className="input-field" type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
          <span className="mt-2 block text-xs text-muted">Minimum 8 characters.</span>
        </label>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Already have an account?{" "}
        <Link href={`/account/login?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="text-foreground underline underline-offset-4">Sign in</Link>
      </p>
    </div>
  );
}
