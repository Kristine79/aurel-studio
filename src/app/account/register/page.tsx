import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { RegisterForm } from "@/components/store/register-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Create Account" };

export default function RegisterPage() {
  return (
    <div className="pb-16 md:pb-24">
      <Container className="py-14 md:py-20">
        <div className="mx-auto max-w-md">
          <p className="label mb-4">Account</p>
          <h1 className="editorial-title text-5xl mb-8">Create account</h1>
          <Suspense>
            <RegisterForm />
          </Suspense>
        </div>
      </Container>
    </div>
  );
}
