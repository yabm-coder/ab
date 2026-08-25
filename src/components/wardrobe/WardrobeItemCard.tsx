"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { X } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useToast } from "@/components/layout/Toast";

export function WardrobeItemCard({
  id,
  brand,
  categoryName,
  color,
  size,
  price,
  imageUrl,
}: {
  id: string;
  brand: string;
  categoryName: string | null;
  color: string;
  size: string | null;
  price: number | null;
  imageUrl: string | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const [removing, setRemoving] = useState(false);

  async function remove() {
    setRemoving(true);
    const res = await fetch(`/api/wardrobe/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast(`Removed ${brand} from your wardrobe`);
      router.refresh();
    } else {
      setRemoving(false);
      toast("Couldn't remove that item — try again", "error");
    }
  }

  return (
    <div className="group relative border border-line bg-paper-raised">
      <div className="relative aspect-[3/4] bg-line-soft">
        {imageUrl ? (
          <Image src={imageUrl} alt={brand} fill unoptimized className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-sm text-ink-faint">
            {brand}
          </div>
        )}
        <button
          onClick={remove}
          disabled={removing}
          aria-label="Remove from wardrobe"
          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-paper/90 text-ink opacity-80 shadow transition-opacity hover:opacity-100 focus-visible:opacity-100 group-hover:opacity-100"
        >
          <X size={14} />
        </button>
      </div>
      <div className="p-3">
        <p className="truncate text-xs font-semibold uppercase tracking-[0.06em]">{brand}</p>
        <p className="truncate text-xs text-ink-soft">
          {categoryName ?? "Item"} · {color}
          {size ? ` · ${size}` : ""}
        </p>
        {price != null && <p className="mt-1 text-xs text-ink-faint">{formatPrice(price)}</p>}
      </div>
    </div>
  );
}
