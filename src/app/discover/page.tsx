import type { Metadata } from "next";
import { getProducts, getBrands, getCategories, getStyles } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";
import { DiscoverFilters } from "@/components/discover/DiscoverFilters";
import { COLORS } from "@/lib/constants";
import { getWishlistProductIds } from "@/lib/wishlist";
import { auth } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Discover",
  description:
    "Browse the full catalog across every brand, from designer to budget — filter by style, color, price and category.",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function DiscoverPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;

  const brandSlugs = first(sp.brands)?.split(",").filter(Boolean) ?? [];
  const categorySlugs = first(sp.categories)?.split(",").filter(Boolean) ?? [];
  const styleSlugs = first(sp.styles)?.split(",").filter(Boolean) ?? [];
  const colors = first(sp.colors)?.split(",").filter(Boolean) ?? [];
  const gender = first(sp.gender) ?? "all";
  const tier = first(sp.tier) ?? "";
  const minPrice = first(sp.minPrice) ?? "";
  const maxPrice = first(sp.maxPrice) ?? "";
  const trending = first(sp.trending) === "true";
  const isNew = first(sp.new) === "true";
  const q = first(sp.q) ?? "";

  const session = await auth();
  const [products, brands, categories, styles, wishlistIds] = await Promise.all([
    getProducts({
      brandSlugs,
      categorySlugs,
      styleSlugs,
      colors,
      gender,
      tier: tier || undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      trending,
      isNew,
      query: q || undefined,
      limit: 120,
    }),
    getBrands(),
    getCategories(),
    getStyles(),
    getWishlistProductIds(session?.user?.id),
  ]);

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <div className="mb-8">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-faint">
          {q ? `Results for “${q}”` : "The full catalog"}
        </p>
        <h1 className="mt-1 font-display text-4xl">Discover</h1>
      </div>

      <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
        <DiscoverFilters
          brands={brands}
          categories={categories}
          styles={styles}
          colors={COLORS}
          current={{ brands: brandSlugs, categories: categorySlugs, styles: styleSlugs, colors, gender, tier, minPrice, maxPrice, trending, isNew, q }}
        />

        <div>
          <p className="mb-4 text-xs text-ink-faint">{products.length} items</p>
          {products.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 xl:grid-cols-4">
              {products.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  authenticated={Boolean(session?.user?.id)}
                  wishlisted={wishlistIds.has(p.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 border border-dashed border-line py-24 text-center">
      <p className="font-display text-2xl">No pieces match yet</p>
      <p className="max-w-sm text-sm text-ink-soft">
        Try clearing a filter or two — the catalog spans luxury, streetwear and everyday
        brands, so there&apos;s usually something close.
      </p>
    </div>
  );
}
