import { Skeleton } from "@/components/ui/Skeleton";
import { OutfitCardSkeleton } from "@/components/product/OutfitCard";

export default function CommunityLoading() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <div className="flex items-end justify-between">
        <div>
          <Skeleton className="h-3 w-40" />
          <Skeleton className="mt-2 h-10 w-48" />
        </div>
        <Skeleton className="h-10 w-40" />
      </div>
      <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <OutfitCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
