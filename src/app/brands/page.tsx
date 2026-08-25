import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { BrandCard } from "@/components/product/BrandCard";

export const metadata: Metadata = {
  title: "Brands",
  description: "From Prada to Zara — browse every brand in the StyleMatch catalog.",
};

const TIER_ORDER = ["luxury", "premium", "sport", "budget"];
const TIER_LABEL: Record<string, string> = {
  luxury: "Designer",
  premium: "Premium",
  sport: "Sport",
  budget: "Everyday",
};

export default async function BrandsPage() {
  const brands = await prisma.brand.findMany({ orderBy: { name: "asc" } });

  const swatchesByBrand = await Promise.all(
    brands.map(async (b) => {
      const products = await prisma.product.findMany({
        where: { brandId: b.id },
        take: 3,
        select: { color: true },
      });
      return { brand: b, swatches: products.map((p) => p.color) };
    })
  );

  const grouped = TIER_ORDER.map((tier) => ({
    tier,
    items: swatchesByBrand.filter((b) => b.brand.tier === tier),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-faint">
        {brands.length} brands, one wardrobe
      </p>
      <h1 className="mt-1 font-display text-4xl">Brands</h1>
      <p className="mt-2 max-w-lg text-sm text-ink-soft">
        From Prada to Zara — browse every brand in the catalog and jump straight into their
        pieces.
      </p>

      {grouped.map((group) => (
        <section key={group.tier} className="mt-12">
          <h2 className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">
            {TIER_LABEL[group.tier]}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {group.items.map(({ brand, swatches }) => (
              <BrandCard key={brand.id} slug={brand.slug} name={brand.name} tier={brand.tier} swatches={swatches} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
