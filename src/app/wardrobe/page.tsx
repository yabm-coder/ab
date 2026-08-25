import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getWardrobe } from "@/lib/wardrobe";
import { getCategories } from "@/lib/products";
import { WardrobeForm } from "@/components/wardrobe/WardrobeForm";
import { WardrobeGrid } from "@/components/wardrobe/WardrobeGrid";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Wardrobe",
  robots: { index: false },
};

export default async function WardrobePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/wardrobe");

  const [items, categories] = await Promise.all([getWardrobe(session.user.id), getCategories()]);

  const zoneCounts = new Map<string, number>();
  for (const item of items) {
    const zone = item.category?.zone ?? item.product?.category.zone;
    if (!zone) continue;
    zoneCounts.set(zone, (zoneCounts.get(zone) ?? 0) + 1);
  }
  const coreZones = ["top", "bottom", "shoes"];
  const combinations = coreZones.reduce((product, zone) => {
    const count = zoneCounts.get(zone) ?? 0;
    return count > 0 ? product * count : product;
  }, coreZones.some((z) => zoneCounts.get(z)) ? 1 : 0);

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-faint">Your closet</p>
          <h1 className="mt-1 font-display text-4xl">Wardrobe</h1>
          {combinations > 1 && (
            <p className="mt-3 text-sm text-ink-soft">
              You have <strong className="text-ink">{Math.min(combinations, 999)}</strong> possible
              outfit combinations available from your wardrobe.
            </p>
          )}
        </div>
        {items.length > 0 && (
          <Button href="/build?from=wardrobe" variant="secondary">
            Build an outfit from my wardrobe
          </Button>
        )}
      </div>

      <div className="mt-8">
        <WardrobeForm categories={categories} />
      </div>

      {items.length === 0 ? (
        <div className="mt-8 flex flex-col items-center gap-3 border border-dashed border-line py-24 text-center">
          <p className="font-display text-2xl">Your wardrobe is empty</p>
          <p className="max-w-sm text-sm text-ink-soft">
            Add the pieces you already own — StyleMatch will start suggesting combinations
            with what you have.
          </p>
        </div>
      ) : (
        <div className="mt-10">
          <WardrobeGrid
            items={items.map((item) => ({
              id: item.id,
              brand: item.brand,
              categoryName: item.category?.name ?? item.product?.category.name ?? null,
              zone: item.category?.zone ?? item.product?.category.zone ?? null,
              color: item.color,
              size: item.size,
              price: item.price,
              imageUrl: item.imageUrl ?? item.product?.imageUrl ?? null,
            }))}
          />
        </div>
      )}
    </div>
  );
}
