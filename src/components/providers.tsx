"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <Toaster position="top-center" toastOptions={{ style: { borderRadius: 0, border: "1px solid #d9d4cc", background: "#fcfbf8", color: "#141414" } }} />
    </SessionProvider>
  );
}
