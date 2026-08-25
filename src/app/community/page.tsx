import type { Metadata } from "next";
import Link from "next/link";
import { getCommunityFeed } from "@/lib/outfits";
import { OutfitCard } from "@/components/product/OutfitCard";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Community",
  description: "Real outfits from real people, mixing designer and everyday brands.",
};

export default async function CommunityPage() {
  const outfits = await getCommunityFeed(60);

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-faint">
            Real outfits, real brands
          </p>
          <h1 className="mt-1 font-display text-4xl">Community</h1>
        </div>
        <Button href="/build" variant="secondary">
          Share your outfit
        </Button>
      </div>

      {outfits.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-3 border border-dashed border-line py-24 text-center">
          <p className="font-display text-2xl">No outfits shared yet</p>
          <p className="max-w-sm text-sm text-ink-soft">
            Be the first — build a look and share it to the community feed.
          </p>
          <Link href="/build" className="mt-2 text-sm text-ink underline underline-offset-4">
            Build an outfit
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 sm:grid-cols-3 lg:grid-cols-4">
          {outfits.map((o) => (
            <OutfitCard key={o.id} outfit={o} />
          ))}
        </div>
      )}
    </div>
  );
}
