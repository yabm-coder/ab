"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/layout/Toast";

export function ProductCardActions({
  productId,
  authenticated,
  initiallyWishlisted,
}: {
  productId: string;
  authenticated: boolean;
  initiallyWishlisted: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [wishlisted, setWishlisted] = useState(initiallyWishlisted);
  const [loading, setLoading] = useState(false);

  async function toggleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!authenticated) {
      router.push(`/login?callbackUrl=/product/${productId}`);
      return;
    }
    setLoading(true);
    const next = !wishlisted;
    setWishlisted(next); // optimistic
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    setLoading(false);
    if (res.ok) {
      const data = await res.json();
      setWishlisted(data.wishlisted);
      toast(data.wishlisted ? "Added to wishlist" : "Removed from wishlist");
      router.refresh();
    } else {
      setWishlisted(!next); // revert
      toast("Couldn't update wishlist — try again", "error");
    }
  }

  function addToOutfit(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    router.push(`/build?add=${productId}`);
  }

  return (
    <div className="absolute right-2 top-2 flex flex-col gap-1.5">
      <button
        onClick={toggleWishlist}
        disabled={loading}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        aria-pressed={wishlisted}
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full bg-paper/90 shadow-sm transition-colors hover:bg-paper",
          wishlisted ? "text-accent" : "text-ink"
        )}
      >
        <Heart size={15} strokeWidth={1.5} fill={wishlisted ? "currentColor" : "none"} />
      </button>
      <button
        onClick={addToOutfit}
        aria-label="Add to outfit"
        className="flex h-8 w-8 items-center justify-center rounded-full bg-paper/90 text-ink opacity-80 shadow-sm transition-opacity hover:bg-paper hover:opacity-100 focus-visible:opacity-100"
      >
        <Plus size={15} strokeWidth={1.5} />
      </button>
    </div>
  );
}
