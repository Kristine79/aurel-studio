"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      className="text-xs tracking-[0.14em] uppercase text-muted underline underline-offset-4 hover:text-foreground"
    >
      Sign out
    </button>
  );
}
