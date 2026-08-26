import type { Metadata } from "next";
import { Search } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { requireCreatorProfile } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { rankBrandsForProfile } from "@/lib/matching";
import { toList } from "@/lib/list";
import { BUDGET_RANGES } from "@/lib/constants";
import { FilterBar } from "./filter-bar";
import { BrandCard } from "./brand-card";

export const metadata: Metadata = {
  title: "Merken ontdekken",
};

export default async function BrandsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" ? sp.category : "";
  const location = typeof sp.location === "string" ? sp.location : "";
  const industry = typeof sp.industry === "string" ? sp.industry : "";
  const budgetLabel = typeof sp.budget === "string" ? sp.budget : "";
  const collab = typeof sp.collab === "string" ? sp.collab : "";

  const { profile } = await requireCreatorProfile();
  if (!profile) return null;

  const [brands, savedBrands] = await Promise.all([
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.savedBrand.findMany({ where: { creatorProfileId: profile.id } }),
  ]);
  const savedIds = new Set(savedBrands.map((s) => s.brandId));

  const budgetRange = BUDGET_RANGES.find((r) => r.label === budgetLabel);

  const filtered = brands.filter((brand) => {
    if (category && brand.category !== category) return false;
    if (location && brand.location !== location) return false;
    if (industry && brand.industry !== industry) return false;
    if (collab && !toList(brand.collaborationTypes).includes(collab)) return false;
    if (budgetRange && (brand.budgetMax < budgetRange.min || brand.budgetMin > budgetRange.max)) {
      return false;
    }
    return true;
  });

  const ranked = rankBrandsForProfile(profile, filtered);
  const locations = Array.from(new Set(brands.map((b) => b.location))).sort();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Merken ontdekken</h1>
        <p className="mt-1 text-sm text-slate-500">
          Voorbeelddata voor de MVP — dit zijn fictieve demo-merken, geen bestaande samenwerkingen.
        </p>
      </div>

      <FilterBar locations={locations} />

      {ranked.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Geen merken gevonden"
          description="Pas je filters aan om meer resultaten te zien."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ranked.map(({ brand, reasons }) => (
            <BrandCard
              key={brand.id}
              brand={brand}
              reason={reasons[0]}
              isSaved={savedIds.has(brand.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
