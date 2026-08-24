import Link from "next/link";
import Image from "next/image";
import type { ProductDTO } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

export function ProductCard({ product }: { product: ProductDTO }) {
  return (
    <Link href={`/product/${product.id}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-line-soft">
        <Image
          src={product.image}
          alt={product.name}
          fill
          unoptimized
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute left-2 top-2 flex flex-col gap-1.5">
          {product.isNew && <Badge tone="accent">New</Badge>}
          {product.isTrending && <Badge tone="gold">Trending</Badge>}
        </div>
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold uppercase tracking-[0.1em] text-ink">
            {product.brand}
          </p>
          <p className="truncate text-sm text-ink-soft">{product.name}</p>
        </div>
        <p className="shrink-0 text-sm text-ink">{formatPrice(product.price, product.currency)}</p>
      </div>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <div>
      <div className="aspect-[3/4] animate-skeleton bg-line-soft" />
      <div className="mt-3 space-y-2">
        <div className="h-3 w-2/3 animate-skeleton bg-line-soft" />
        <div className="h-3 w-1/3 animate-skeleton bg-line-soft" />
      </div>
    </div>
  );
}
