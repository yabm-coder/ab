import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Registreren",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Maak je creatoraccount"
      description="Start gratis en ontdek binnen enkele minuten je eerste merkmatches."
      footer={
        <>
          Heb je al een account?{" "}
          <Link href="/login" className="font-medium text-brand-600 hover:text-brand-700">
            Log in
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
