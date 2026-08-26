import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/current-user";
import { OnboardingForm } from "./onboarding-form";

export const metadata: Metadata = {
  title: "Profiel aanmaken",
};

export default async function OnboardingPage() {
  const user = await requireUser();
  if (user.creatorProfile?.onboardingCompleted) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-grid px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="mb-8 inline-block">
          <Logo />
        </Link>
        <Card className="p-8 sm:p-10">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Maak je creatorprofiel compleet
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Dit duurt ongeveer 3 minuten en helpt ons de juiste merken voor je te vinden.
          </p>
          <div className="mt-8">
            <OnboardingForm />
          </div>
        </Card>
      </div>
    </div>
  );
}
