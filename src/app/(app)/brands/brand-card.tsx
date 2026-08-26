import { Bookmark, BookmarkCheck, MapPin, Sparkles } from "lucide-react";
import type { Brand } from "@prisma/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { gradientFor, initials } from "@/lib/utils";
import { saveBrand } from "./actions";

export function BrandCard({
  brand,
  reason,
  isSaved,
}: {
  brand: Brand;
  reason?: string;
  isSaved: boolean;
}) {
  const saveWithId = saveBrand.bind(null, brand.id);

  return (
    <Card className="flex flex-col p-6 transition-shadow hover:shadow-soft-lg">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${gradientFor(
              brand.name
            )} text-sm font-semibold text-white`}
          >
            {initials(brand.name)}
          </div>
          <div>
            <p className="font-semibold text-slate-900">{brand.name}</p>
            <p className="flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="h-3 w-3" /> {brand.location}
            </p>
          </div>
        </div>
        <form action={saveWithId}>
          <button
            type="submit"
            aria-label={isSaved ? "Opgeslagen" : "Merk opslaan"}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-brand-600 disabled:text-brand-600"
            disabled={isSaved}
          >
            {isSaved ? <BookmarkCheck className="h-4.5 w-4.5" /> : <Bookmark className="h-4.5 w-4.5" />}
          </button>
        </form>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <Badge variant="outline">{brand.category}</Badge>
        <Badge variant="outline">{brand.industry}</Badge>
        <Badge variant="default">Demo merk</Badge>
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-slate-600">{brand.description}</p>

      {reason && (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-brand-50/60 p-3 text-xs text-brand-700">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
          {reason}
        </div>
      )}

      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="text-xs text-slate-400">
          Budget €{brand.budgetMin} - €{brand.budgetMax}
        </p>
        <Button href={`/brands/${brand.slug}`} size="sm">
          Bekijk merk
        </Button>
      </div>
    </Card>
  );
}
