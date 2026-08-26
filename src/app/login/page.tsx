import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Inloggen",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Welkom terug"
      description="Log in om verder te gaan met je merkmatches en pitches."
      footer={
        <>
          Nog geen account?{" "}
          <Link href="/register" className="font-medium text-brand-600 hover:text-brand-700">
            Registreer gratis
          </Link>
        </>
      }
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
