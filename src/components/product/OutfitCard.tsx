import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { Skeleton } from "@/components/ui/Skeleton";

export type OutfitCardData = {
  id: string;
  name: string;
  coverImageUrl: string | null;
  brands: string[];
  totalPrice: number;
  likeCount: number;
  creatorName: string;
  isPublic: boolean;
};

export function OutfitCard({
  outfit,
  actions,
}: {
  outfit: OutfitCardData;
  /** Optional overlay slot (e.g. an owner-only menu) rendered top-right of the image. */
  actions?: React.ReactNode;
}) {
  return (
    <div className="group relative">
      {actions && <div className="absolute right-2 top-2 z-10">{actions}</div>}
      <Link href={`/outfit/${outfit.id}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-line-soft">
          {outfit.coverImageUrl ? (
            <Image
              src={outfit.coverImageUrl}
              alt={outfit.name}
              fill
              unoptimized
              sizes="(max-width: 768px) 90vw, 33vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-display text-sm text-ink-faint">
              {outfit.name}
            </div>
          )}
          {!outfit.isPublic && (
            <span className="absolute left-2 top-2 border border-ink/15 bg-paper/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-soft">
              Private
            </span>
          )}
        </div>
        <div className="mt-3">
          <p className="font-display text-base text-ink">{outfit.name}</p>
          <p className="mt-1 truncate text-xs uppercase tracking-[0.08em] text-ink-faint">
            {outfit.brands.join(" · ")}
          </p>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-sm text-ink">{formatPrice(outfit.totalPrice)}</span>
            <span className="flex items-center gap-1 text-xs text-ink-faint">
              <Heart size={13} strokeWidth={1.5} />
              {outfit.likeCount.toLocaleString("nl-NL")}
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}

export function OutfitCardSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-[4/5]" />
      <div className="mt-3 space-y-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
  );
}
