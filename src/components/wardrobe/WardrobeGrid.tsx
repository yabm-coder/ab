"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { WardrobeItemCard } from "@/components/wardrobe/WardrobeItemCard";

export type WardrobeGridItem = {
  id: string;
  brand: string;
  categoryName: string | null;
  zone: string | null;
  color: string;
  size: string | null;
  price: number | null;
  imageUrl: string | null;
};

const ZONE_GROUPS: { key: string; label: string; zones: string[] }[] = [
  { key: "outerwear", label: "Outerwear", zones: ["outerwear"] },
  { key: "tops", label: "Tops", zones: ["top", "dress"] },
  { key: "bottoms", label: "Bottoms", zones: ["bottom"] },
  { key: "shoes", label: "Shoes", zones: ["shoes"] },
  {
    key: "accessories",
    label: "Accessories",
    zones: ["bag", "watch", "jewelry", "eyewear", "headwear", "accessory"],
  },
];

export function WardrobeGrid({ items }: { items: WardrobeGridItem[] }) {
  const [activeKey, setActiveKey] = useState("all");

  const availableGroups = useMemo(
    () => ZONE_GROUPS.filter((g) => items.some((i) => i.zone && g.zones.includes(i.zone))),
    [items]
  );

  const visibleItems = useMemo(() => {
    if (activeKey === "all") return items;
    const group = ZONE_GROUPS.find((g) => g.key === activeKey);
    if (!group) return items;
    return items.filter((i) => i.zone && group.zones.includes(i.zone));
  }, [items, activeKey]);

  return (
    <div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <FilterTab active={activeKey === "all"} onClick={() => setActiveKey("all")}>
          All
        </FilterTab>
        {availableGroups.map((g) => (
          <FilterTab key={g.key} active={activeKey === g.key} onClick={() => setActiveKey(g.key)}>
            {g.label}
          </FilterTab>
        ))}
      </div>

      {visibleItems.length === 0 ? (
        <p className="mt-8 text-sm text-ink-faint">No pieces in this category yet.</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {visibleItems.map((item) => (
            <WardrobeItemCard
              key={item.id}
              id={item.id}
              brand={item.brand}
              categoryName={item.categoryName}
              color={item.color}
              size={item.size}
              price={item.price}
              imageUrl={item.imageUrl}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "shrink-0 border px-4 py-1.5 text-xs font-medium uppercase tracking-[0.08em] transition-colors",
        active ? "border-ink bg-ink text-paper" : "border-line text-ink-soft hover:border-ink hover:text-ink"
      )}
    >
      {children}
    </button>
  );
}
