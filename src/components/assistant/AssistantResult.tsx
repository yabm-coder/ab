"use client";

import Image from "next/image";
import { useState } from "react";
import { RefreshCw, Repeat } from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ReplaceItemPanel } from "@/components/assistant/ReplaceItemPanel";
import type { BuilderItem } from "@/lib/types";
import type { GeneratedOutfitDTO } from "@/lib/ai/types";

export function AssistantResult({
  outfit,
  onReplace,
  onSave,
  onEditInBuilder,
  onTryAnother,
  saving,
}: {
  outfit: GeneratedOutfitDTO;
  onReplace: (zone: string, replacement: BuilderItem) => void;
  onSave: () => void;
  onEditInBuilder: () => void;
  onTryAnother: () => void;
  saving: boolean;
}) {
  const [replacingZone, setReplacingZone] = useState<string | null>(null);
  const overBudget = outfit.budget != null && outfit.totalPrice > outfit.budget;

  return (
    <div className="animate-fade-in-up">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-faint">Your look</p>
      <h1 className="mt-1 font-display text-4xl">{outfit.title}</h1>
      <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">{outfit.description}</p>

      {outfit.styleTags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {outfit.styleTags.map((tag) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
        </div>
      )}

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {outfit.items.map((item) => (
          <div key={`${item.source}:${item.id}`} className="flex flex-col">
            <div className="relative aspect-[3/4] overflow-hidden bg-line-soft">
              {item.image ? (
                <Image src={item.image} alt={item.name} fill unoptimized sizes="200px" className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center font-display text-sm text-ink-faint">
                  {item.brand}
                </div>
              )}
              <span className="absolute left-2 top-2">
                <Badge tone={item.source === "wardrobe" ? "accent" : "default"}>
                  {item.source === "wardrobe" ? "Your wardrobe" : "StyleMatch"}
                </Badge>
              </span>
            </div>
            <p className="mt-2 truncate text-xs font-semibold uppercase tracking-[0.06em]">{item.brand}</p>
            <p className="truncate text-xs text-ink-soft">{item.name}</p>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-sm text-ink">{formatPrice(item.price, item.currency)}</span>
              <button
                onClick={() => setReplacingZone(replacingZone === item.zone ? null : item.zone)}
                className="flex items-center gap-1 text-[11px] uppercase tracking-[0.06em] text-ink-faint hover:text-ink"
              >
                <Repeat size={11} /> Replace
              </button>
            </div>
            {replacingZone === item.zone && (
              <div className="col-span-full">
                <ReplaceItemPanel
                  item={item}
                  onClose={() => setReplacingZone(null)}
                  onPick={(replacement) => {
                    onReplace(item.zone, replacement);
                    setReplacingZone(null);
                  }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 border-t border-line pt-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.1em] text-ink-faint">Total</p>
            <p className="font-display text-3xl">
              {formatPrice(outfit.totalPrice, outfit.currency)}
              {outfit.budget != null && (
                <span className="ml-2 text-base text-ink-faint">/ {formatPrice(outfit.budget, outfit.currency)}</span>
              )}
            </p>
            {overBudget && (
              <p className="mt-1 text-xs text-accent">
                Closest match — {formatPrice(outfit.totalPrice - outfit.budget!, outfit.currency)} over budget.
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-[0.1em] text-ink-faint">Style Match</p>
            <p className="font-display text-3xl">{outfit.compatibility}%</p>
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-faint">
          Based on shared style across these pieces — a StyleMatch score, not an objective fashion
          truth.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={onSave} disabled={saving}>
          {saving ? "Saving…" : "Save outfit"}
        </Button>
        <Button onClick={onEditInBuilder} variant="secondary">
          Edit outfit
        </Button>
        <Button onClick={onTryAnother} variant="ghost" className={cn("flex items-center gap-2")}>
          <RefreshCw size={14} /> Try another
        </Button>
      </div>
    </div>
  );
}
