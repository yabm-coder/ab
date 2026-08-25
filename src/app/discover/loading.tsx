import { Skeleton } from "@/components/ui/Skeleton";
import { ProductCardSkeleton } from "@/components/product/ProductCard";

export default function DiscoverLoading() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <Skeleton className="h-3 w-32" />
      <Skeleton className="mt-2 h-10 w-48" />

      <div className="mt-8 grid gap-10 lg:grid-cols-[220px_1fr]">
        <div className="hidden flex-col gap-8 lg:flex">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i}>
              <Skeleton className="mb-3 h-3 w-16" />
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: 4 }).map((__, j) => (
                  <Skeleton key={j} className="h-7 w-16" />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div>
          <Skeleton className="mb-4 h-3 w-16" />
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
