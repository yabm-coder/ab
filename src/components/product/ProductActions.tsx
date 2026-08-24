"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { ProductDTO } from "@/lib/types";

export function ProductActions({
  product,
  authenticated,
  initiallyInWardrobe,
  initiallyWishlisted,
}: {
  product: ProductDTO;
  authenticated: boolean;
  initiallyInWardrobe: boolean;
  initiallyWishlisted: boolean;
}) {
  const router = useRouter();
  const [inWardrobe, setInWardrobe] = useState(initiallyInWardrobe);
  const [wishlisted, setWishlisted] = useState(initiallyWishlisted);
  const [loading, setLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  async function toggleWishlist() {
    if (!authenticated) {
      router.push(`/login?callbackUrl=/product/${product.id}`);
      return;
    }
    setWishlistLoading(true);
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id }),
    });
    setWishlistLoading(false);
    if (res.ok) {
      const data = await res.json();
      setWishlisted(data.wishlisted);
    }
  }

  async function addToWardrobe() {
    if (!authenticated) {
      router.push(`/login?callbackUrl=/product/${product.id}`);
      return;
    }
    setLoading(true);
    const res = await fetch("/api/wardrobe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        brand: product.brand,
        categorySlug: product.categorySlug,
        color: product.color,
        price: product.price,
        imageUrl: product.image,
      }),
    });
    setLoading(false);
    if (res.ok) {
      setInWardrobe(true);
      router.refresh();
    }
  }

  function addToOutfit() {
    router.push(`/build?add=${product.id}`);
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Button onClick={addToOutfit} className="flex-1">
        Add to outfit
      </Button>
      <Button
        onClick={addToWardrobe}
        variant="secondary"
        disabled={loading || inWardrobe}
        className="flex-1"
      >
        {inWardrobe ? "In your wardrobe" : loading ? "Adding…" : "Add to wardrobe"}
      </Button>
      <button
        onClick={toggleWishlist}
        disabled={wishlistLoading}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center border transition-colors",
          wishlisted ? "border-accent text-accent" : "border-line text-ink-soft hover:border-ink hover:text-ink"
        )}
      >
        <Heart size={18} strokeWidth={1.5} fill={wishlisted ? "currentColor" : "none"} />
      </button>
    </div>
  );
}
