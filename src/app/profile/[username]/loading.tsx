import { Skeleton } from "@/components/ui/Skeleton";
import { OutfitCardSkeleton } from "@/components/product/OutfitCard";

export default function ProfileLoading() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10 sm:px-8">
      <div className="flex flex-col items-center gap-4 border-b border-line pb-10 sm:flex-row">
        <Skeleton className="h-24 w-24 shrink-0 rounded-full" />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
      </div>

      <div className="py-10">
        <Skeleton className="h-7 w-40" />
        <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <OutfitCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
