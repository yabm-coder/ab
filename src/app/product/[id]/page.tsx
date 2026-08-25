import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductById, getRelatedProducts } from "@/lib/products";
import { auth } from "@/lib/auth";
import { isProductInWardrobe, countCombinableWardrobeItems } from "@/lib/wardrobe";
import { getWishlistProductIds } from "@/lib/wishlist";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductActions } from "@/components/product/ProductActions";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return { title: "Product not found" };

  const title = `${product.brand} ${product.name}`;
  const description = `${formatPrice(product.price, product.currency)} — ${product.color} ${product.category.toLowerCase()} from ${product.brand}. ${product.description}`;

  return {
    title,
    description,
    // product.image is an inline data: URI in demo mode, which social
    // crawlers can't fetch as an og:image — omitted until a live feed
    // (e.g. Awin) supplies real, hosted photography.
    openGraph: { title: `${title} | StyleMatch`, description },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  const [session, related] = await Promise.all([auth(), getRelatedProducts(product, 4)]);

  const [inWardrobe, combinableCount, wishlistIds] = session?.user?.id
    ? await Promise.all([
        isProductInWardrobe(session.user.id, product.id),
        countCombinableWardrobeItems(session.user.id, product.zone),
        getWishlistProductIds(session.user.id),
      ])
    : [false, 0, new Set<string>()];

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <div className="mb-6 flex items-center gap-2 text-xs text-ink-faint">
        <Link href="/discover" className="hover:text-ink">Discover</Link>
        <span>/</span>
        <Link href={`/discover?categories=${product.categorySlug}`} className="hover:text-ink">
          {product.category}
        </Link>
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-[3/4] overflow-hidden bg-line-soft">
          <Image src={product.image} alt={product.name} fill unoptimized className="object-cover" />
          <div className="absolute left-3 top-3 flex flex-col gap-1.5">
            {product.isNew && <Badge tone="accent">New</Badge>}
            {product.isTrending && <Badge tone="gold">Trending</Badge>}
          </div>
        </div>

        <div className="flex flex-col">
          <Link
            href={`/discover?brands=${product.brandSlug}`}
            className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft hover:text-ink"
          >
            {product.brand}
          </Link>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl">{product.name}</h1>
          <p className="mt-3 text-xl text-ink">{formatPrice(product.price, product.currency)}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            <Badge>{product.color}</Badge>
            <Badge>{product.category}</Badge>
            <Badge tone={product.availability === "in_stock" ? "success" : "default"}>
              {product.availability === "in_stock" ? "In stock" : "Sold out"}
            </Badge>
          </div>

          <p className="mt-6 max-w-md text-sm leading-relaxed text-ink-soft">{product.description}</p>

          {session?.user?.id && combinableCount > 0 && (
            <p className="mt-4 text-sm text-ink-soft">
              This piece works well with{" "}
              <Link href="/wardrobe" className="text-ink underline underline-offset-4">
                {combinableCount} item{combinableCount === 1 ? "" : "s"}
              </Link>{" "}
              in your wardrobe.
            </p>
          )}

          <div className="mt-8">
            <ProductActions
              product={product}
              authenticated={Boolean(session?.user?.id)}
              initiallyInWardrobe={inWardrobe}
              initiallyWishlisted={wishlistIds.has(product.id)}
            />
          </div>

          {product.styleTags.length > 0 && (
            <div className="mt-8 border-t border-line-soft pt-6">
              <p className="mb-2 text-xs font-medium uppercase tracking-[0.12em] text-ink-faint">
                Fits the mood
              </p>
              <div className="flex flex-wrap gap-2">
                {product.styleTags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/discover?styles=${tag}`}
                    className="border border-line px-3 py-1 text-xs uppercase tracking-[0.06em] text-ink-soft hover:border-ink hover:text-ink"
                  >
                    {tag.replace("-", " ")}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-2xl">Complete your look</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-4">
            {related.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                authenticated={Boolean(session?.user?.id)}
                wishlisted={wishlistIds.has(p.id)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
