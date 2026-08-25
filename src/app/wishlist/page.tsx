import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toProductDTO } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";

export const metadata: Metadata = {
  title: "Wishlist",
  robots: { index: false },
};

export default async function WishlistPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/wishlist");

  const items = await prisma.wishlistItem.findMany({
    where: { userId: session.user.id },
    include: {
      product: { include: { brand: true, category: true, styles: { include: { style: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  const products = items.map((i) => toProductDTO(i.product));

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-faint">Your list</p>
      <h1 className="mt-1 font-display text-4xl">Wishlist</h1>

      {products.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-3 border border-dashed border-line py-24 text-center">
          <p className="font-display text-2xl">Nothing saved yet</p>
          <p className="max-w-sm text-sm text-ink-soft">
            Tap the heart on any product to keep track of pieces you want to come back to.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} authenticated wishlisted />
          ))}
        </div>
      )}
    </div>
  );
}
