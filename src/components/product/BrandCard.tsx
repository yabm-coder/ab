import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { COLOR_SWATCH } from "@/lib/constants";
import { Skeleton } from "@/components/ui/Skeleton";

const TIER_LABEL: Record<string, string> = {
  luxury: "Designer",
  premium: "Premium",
  sport: "Sport",
  budget: "Budget",
};

export function BrandCard({
  slug,
  name,
  tier,
  swatches,
}: {
  slug: string;
  name: string;
  tier: string;
  swatches: string[];
}) {
  return (
    <Link
      href={`/discover?brands=${slug}`}
      className="group flex flex-col justify-between border border-line bg-paper-raised p-6 transition-colors hover:border-ink"
    >
      <div className="flex items-start justify-between">
        <span className="font-display text-2xl">{name}</span>
        <Badge tone={tier === "luxury" ? "gold" : "default"}>{TIER_LABEL[tier] ?? tier}</Badge>
      </div>
      <div className="mt-8 flex gap-1.5">
        {swatches.map((c, i) => (
          <span
            key={i}
            className="h-3 w-3 rounded-full border border-ink/10"
            style={{ background: COLOR_SWATCH[c] ?? "#8a3324" }}
          />
        ))}
      </div>
    </Link>
  );
}

export function BrandCardSkeleton() {
  return (
    <div className="flex flex-col justify-between border border-line bg-paper-raised p-6">
      <div className="flex items-start justify-between">
        <Skeleton className="h-7 w-24" />
        <Skeleton className="h-5 w-16" />
      </div>
      <div className="mt-8 flex gap-1.5">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-3 w-3 rounded-full" />
        ))}
      </div>
    </div>
  );
}
