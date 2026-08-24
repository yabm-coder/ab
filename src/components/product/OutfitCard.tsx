import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export type OutfitCardData = {
  id: string;
  name: string;
  coverImageUrl: string | null;
  brands: string[];
  totalPrice: number;
  likeCount: number;
  creatorName: string;
};

export function OutfitCard({ outfit }: { outfit: OutfitCardData }) {
  return (
    <Link href={`/outfit/${outfit.id}`} className="group block">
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
  );
}
