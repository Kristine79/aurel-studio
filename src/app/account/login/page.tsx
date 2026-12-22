import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { LoginForm } from "@/components/store/login-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Sign In" };

export default function LoginPage() {
  return (
    <div className="pb-16 md:pb-24">
      <Container className="py-14 md:py-20">
        <div className="mx-auto max-w-md">
          <p className="label mb-4">Account</p>
          <h1 className="editorial-title text-5xl mb-8">Sign in</h1>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </Container>
    </div>
  );
}
