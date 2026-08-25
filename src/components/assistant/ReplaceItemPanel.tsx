"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils";
import type { BuilderItem } from "@/lib/types";

type Groups = {
  similar: BuilderItem[];
  cheaper: BuilderItem[];
  premium: BuilderItem[];
  differentBrand: BuilderItem[];
};

const GROUP_LABELS: { key: keyof Groups; label: string }[] = [
  { key: "similar", label: "Similar" },
  { key: "cheaper", label: "Cheaper" },
  { key: "premium", label: "Premium" },
  { key: "differentBrand", label: "Different brand" },
];

export function ReplaceItemPanel({
  item,
  onPick,
  onClose,
}: {
  item: BuilderItem;
  onPick: (replacement: BuilderItem) => void;
  onClose: () => void;
}) {
  const [groups, setGroups] = useState<Groups | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // `item` never changes on an already-mounted panel — only one item can be
  // "replacing" at a time, and switching targets unmounts this component and
  // mounts a fresh one for the new item — so this effect only ever runs once
  // per mount and doesn't need to reset loading/error state first.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/ai/replace-item", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        zone: item.zone,
        price: item.price,
        brand: item.brand,
        styleTags: item.styleTags,
        excludeId: item.source === "catalog" ? item.id : undefined,
      }),
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!cancelled) setGroups(data.groups);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [item]);

  return (
    <div className="border-t border-line-soft bg-line-soft/40 p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-ink-faint">
          Replace {item.brand} {item.name}
        </p>
        <button onClick={onClose} className="text-xs text-ink-soft hover:text-ink">
          Cancel
        </button>
      </div>

      {loading && <p className="text-sm text-ink-faint">Finding alternatives…</p>}
      {error && <p className="text-sm text-accent">Couldn&apos;t load alternatives — try again.</p>}

      {groups && (
        <div className="flex flex-col gap-4">
          {GROUP_LABELS.map(({ key, label }) => {
            const options = groups[key];
            if (options.length === 0) return null;
            return (
              <div key={key}>
                <p className="mb-2 text-[11px] uppercase tracking-[0.1em] text-ink-faint">{label}</p>
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                  {options.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => onPick(option)}
                      className="flex w-28 shrink-0 flex-col items-start border border-line bg-paper-raised p-2 text-left transition-colors hover:border-ink"
                    >
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-line-soft">
                        {option.image && (
                          <Image src={option.image} alt={option.name} fill unoptimized sizes="112px" className="object-cover" />
                        )}
                      </div>
                      <p className="mt-2 w-full truncate text-[10px] font-semibold uppercase tracking-[0.05em]">
                        {option.brand}
                      </p>
                      <p className="w-full truncate text-[11px] text-ink-soft">{formatPrice(option.price, option.currency)}</p>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
          {Object.values(groups).every((g) => g.length === 0) && (
            <p className="text-sm text-ink-faint">No alternatives found for this piece.</p>
          )}
        </div>
      )}
    </div>
  );
}
