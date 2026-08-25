import { Skeleton } from "@/components/ui/Skeleton";
import { BrandCardSkeleton } from "@/components/product/BrandCard";

export default function BrandsLoading() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <Skeleton className="h-3 w-48" />
      <Skeleton className="mt-2 h-10 w-40" />
      <Skeleton className="mt-3 h-4 w-96 max-w-full" />

      <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <BrandCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
