import { Skeleton } from "@/components/ui/Skeleton";

export default function OutfitLoading() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10 sm:px-8">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="grid grid-cols-2 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[3/4]" />
          ))}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="mt-4 h-10 w-3/4" />
          <Skeleton className="mt-3 h-6 w-32" />
          <Skeleton className="mt-5 h-8 w-48" />
        </div>
      </div>
    </div>
  );
}
