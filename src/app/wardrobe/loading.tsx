import { Skeleton } from "@/components/ui/Skeleton";

export default function WardrobeLoading() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-2 h-10 w-48" />
      <Skeleton className="mt-8 h-11 w-48" />

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i}>
            <Skeleton className="aspect-[3/4]" />
            <Skeleton className="mt-3 h-3 w-2/3" />
            <Skeleton className="mt-2 h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}
