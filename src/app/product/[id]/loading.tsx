import { Skeleton } from "@/components/ui/Skeleton";
import { ProductCardSkeleton } from "@/components/product/ProductCard";

export default function ProductLoading() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <Skeleton className="mb-6 h-3 w-40" />
      <div className="grid gap-10 lg:grid-cols-2">
        <Skeleton className="aspect-[3/4]" />
        <div>
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-2 h-10 w-3/4" />
          <Skeleton className="mt-3 h-6 w-24" />
          <div className="mt-4 flex gap-2">
            <Skeleton className="h-6 w-16" />
            <Skeleton className="h-6 w-20" />
          </div>
          <Skeleton className="mt-6 h-16 w-full max-w-md" />
          <div className="mt-8 flex gap-3">
            <Skeleton className="h-11 flex-1 max-w-40" />
            <Skeleton className="h-11 flex-1 max-w-40" />
          </div>
        </div>
      </div>
      <div className="mt-20">
        <Skeleton className="h-8 w-48" />
        <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
