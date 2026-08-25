import { Skeleton } from "@/components/ui/Skeleton";
import { ProductCardSkeleton } from "@/components/product/ProductCard";

export default function BuildLoading() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <Skeleton className="h-3 w-32" />
      <Skeleton className="mt-2 h-10 w-64" />
      <Skeleton className="mt-3 h-4 w-96 max-w-full" />

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="flex gap-2 border-b border-line pb-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-20" />
            ))}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
        <Skeleton className="h-[600px]" />
      </div>
    </div>
  );
}
