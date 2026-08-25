import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ProductCard } from "@/components/product/ProductCard";
import { OutfitCard } from "@/components/product/OutfitCard";
import { StyleCard } from "@/components/product/StyleCard";
import { BrandCard } from "@/components/product/BrandCard";
import { getProducts, getStyleSamples, getBrandSamples } from "@/lib/products";
import { getPopularOutfits } from "@/lib/outfits";
import { getWishlistProductIds } from "@/lib/wishlist";
import { auth } from "@/lib/auth";
import { COLOR_SWATCH as SWATCH } from "@/lib/constants";

export default async function HomePage() {
  const session = await auth();
  const [trendingProducts, styleSamples, brandSamples, popularOutfits, wishlistIds] = await Promise.all([
    getProducts({ trending: true, limit: 8 }),
    getStyleSamples(6),
    getBrandSamples(8),
    getPopularOutfits(6),
    getWishlistProductIds(session?.user?.id),
  ]);

  return (
    <div>
      {/* Hero */}
      <section className="relative flex min-h-[86vh] flex-col justify-end overflow-hidden bg-ink text-paper">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 55% at 78% 22%, rgba(168,132,63,0.28), transparent 65%), radial-gradient(45% 50% at 15% 85%, rgba(138,51,36,0.22), transparent 60%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(250,248,245,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(250,248,245,0.6) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
        <div className="absolute right-[6%] top-[16%] hidden gap-3 sm:flex">
          {trendingProducts.slice(0, 4).map((p, i) => (
            <span
              key={p.id}
              className="h-3 w-3 rounded-full opacity-70"
              style={{ background: SWATCH[p.color] ?? "#a8843f", marginTop: i % 2 ? 18 : 0 }}
            />
          ))}
        </div>
        <div className="relative mx-auto w-full max-w-[1400px] px-5 pb-16 pt-32 sm:px-8">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.3em] text-paper/60">
            Every brand. One wardrobe.
          </p>
          <h1 className="font-display text-[13vw] leading-[0.92] tracking-tight sm:text-[9vw] lg:text-[7.5vw]">
            Build your
            <br />
            style.
          </h1>
          <p className="mt-6 max-w-md text-base text-paper/75 sm:text-lg">
            Mix every brand. Build every look. Make it yours.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button href="/build" size="lg" variant="outline" className="!border-paper !text-paper hover:!bg-paper hover:!text-ink">
              Build your outfit
            </Button>
            <Button href="/discover" size="lg" variant="ghost" className="!text-paper hover:!bg-paper/10">
              Explore styles
            </Button>
          </div>
        </div>
      </section>

      {/* The core idea, spelled out with a real mixed-brand outfit */}
      {popularOutfits[0] && (
        <section className="border-b border-line bg-paper-raised py-8">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-5 sm:px-8">
            <div className="flex flex-wrap items-center gap-3">
              {popularOutfits[0].brands.map((brand, i) => (
                <span key={brand} className="flex items-center gap-3">
                  {i > 0 && <span className="text-ink-faint">+</span>}
                  <span className="font-display text-lg sm:text-xl">{brand}</span>
                </span>
              ))}
              <span className="text-ink-faint">=</span>
              <span className="text-sm uppercase tracking-[0.1em] text-ink-soft">one outfit</span>
            </div>
            <Link
              href={`/outfit/${popularOutfits[0].id}`}
              className="shrink-0 text-xs font-medium uppercase tracking-[0.14em] text-ink-soft hover:text-ink"
            >
              View &ldquo;{popularOutfits[0].name}&rdquo; →
            </Link>
          </div>
        </section>
      )}

      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        {/* Trending styles */}
        <section className="pt-20">
          <SectionHeader eyebrow="Curated" title="Trending styles" href="/discover" />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {styleSamples.map(({ style, image }) => (
              <StyleCard key={style.id} slug={style.slug} name={style.name} image={image} />
            ))}
          </div>
        </section>

        {/* Popular outfits */}
        <section className="pt-24">
          <SectionHeader eyebrow="From the community" title="Popular outfits" href="/community" />
          <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {popularOutfits.map((o) => (
              <OutfitCard key={o.id} outfit={o} />
            ))}
          </div>
        </section>

        {/* Trending brands */}
        <section className="pt-24">
          <SectionHeader eyebrow="From Prada to Zara" title="Trending brands" href="/brands" />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {brandSamples.map(({ brand, swatches }) => (
              <BrandCard key={brand.id} slug={brand.slug} name={brand.name} tier={brand.tier} swatches={swatches} />
            ))}
          </div>
        </section>

        {/* Style inspiration / editorial */}
        <section className="my-24 grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col justify-center gap-4 border border-line bg-paper-raised p-10 sm:p-14">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-faint">
              Style inspiration
            </p>
            <h2 className="font-display text-3xl leading-tight sm:text-4xl">
              &ldquo;Quiet luxury, but make it Zara.&rdquo;
            </h2>
            <p className="text-sm text-ink-soft">
              Not sure where to start? Describe the outfit you want in plain language and let
              the AI stylist assemble it from real pieces across every brand in the catalog.
            </p>
            <div>
              <Button href="/assistant" variant="primary">
                Ask the AI stylist
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {trendingProducts.slice(0, 4).map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                authenticated={Boolean(session?.user?.id)}
                wishlisted={wishlistIds.has(p.id)}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  href,
}: {
  eyebrow: string;
  title: string;
  href: string;
}) {
  return (
    <div className="flex items-end justify-between">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-faint">{eyebrow}</p>
        <h2 className="mt-1 font-display text-3xl">{title}</h2>
      </div>
      <Link
        href={href}
        className="hidden text-xs font-medium uppercase tracking-[0.14em] text-ink-soft hover:text-ink sm:block"
      >
        View all →
      </Link>
    </div>
  );
}
