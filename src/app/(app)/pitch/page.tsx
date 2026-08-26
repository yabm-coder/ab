import type { Metadata } from "next";
import { Suspense } from "react";
import { startOfMonth } from "date-fns";
import { Search } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { requireCreatorProfile } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { PLAN_LIMITS } from "@/lib/constants";
import { PitchGenerator } from "./pitch-generator";

export const metadata: Metadata = {
  title: "AI Pitch Generator",
};

export default async function PitchPage() {
  const { user, profile } = await requireCreatorProfile();
  if (!profile) return null;

  const brands = await prisma.brand.findMany({ orderBy: { name: "asc" } });

  if (brands.length === 0) {
    return (
      <EmptyState
        icon={Search}
        title="Geen merken beschikbaar"
        description="Er zijn nog geen merken om een pitch voor te genereren."
        action={<Button href="/brands">Ontdek merken</Button>}
      />
    );
  }

  const plan = user.subscription?.plan ?? "FREE";
  const monthlyLimit = PLAN_LIMITS[plan].pitchesPerMonth;
  const pitchesUsed = await prisma.pitch.count({
    where: { creatorProfileId: profile.id, createdAt: { gte: startOfMonth(new Date()) } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">AI Pitch Generator</h1>
        <p className="mt-1 text-sm text-slate-500">
          Genereer een persoonlijke pitch op basis van je profiel. Controleer en verstuur &apos;m
          altijd zelf.
        </p>
      </div>
      <Suspense>
        <PitchGenerator brands={brands} monthlyLimit={monthlyLimit} pitchesUsed={pitchesUsed} />
      </Suspense>
    </div>
  );
}
