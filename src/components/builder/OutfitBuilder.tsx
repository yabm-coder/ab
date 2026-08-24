"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  DndContext,
  DragOverlay,
  useDraggable,
  useDroppable,
  type DragEndEvent,
  type DragStartEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { X, Plus, GripVertical } from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { useMounted } from "@/lib/useMounted";
import { formatPrice, cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";

type Tab = {
  key: string;
  label: string;
  zones: string[];
};

const TABS: Tab[] = [
  { key: "outerwear", label: "Outerwear", zones: ["outerwear"] },
  { key: "top", label: "Tops", zones: ["top"] },
  { key: "dress", label: "Dresses", zones: ["dress"] },
  { key: "bottom", label: "Bottoms", zones: ["bottom"] },
  { key: "shoes", label: "Shoes", zones: ["shoes"] },
  { key: "accessories", label: "Accessories", zones: ["bag", "watch", "jewelry", "eyewear", "headwear", "accessory"] },
];

const MANNEQUIN_ZONES = [
  { zone: "headwear", label: "Headwear" },
  { zone: "eyewear", label: "Eyewear" },
  { zone: "outerwear", label: "Outerwear" },
  { zone: "top", label: "Top" },
  { zone: "dress", label: "Dress" },
  { zone: "bottom", label: "Bottom" },
  { zone: "shoes", label: "Shoes" },
];

const ACCESSORY_ZONES = [
  { zone: "bag", label: "Bag" },
  { zone: "watch", label: "Watch" },
  { zone: "jewelry", label: "Jewelry" },
  { zone: "accessory", label: "Accessory" },
];

function compatibilityScore(items: ProductDTO[]) {
  if (items.length === 0) return 0;
  if (items.length === 1) return 60;
  let overlapSum = 0;
  let pairs = 0;
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = new Set(items[i].styleTags);
      const b = new Set(items[j].styleTags);
      const intersection = [...a].filter((x) => b.has(x)).length;
      const union = new Set([...a, ...b]).size || 1;
      overlapSum += intersection / union;
      pairs++;
    }
  }
  const avg = pairs ? overlapSum / pairs : 0;
  return Math.round(45 + avg * 50);
}

export function OutfitBuilder({
  products,
  authenticated,
  initialProductId,
}: {
  products: ProductDTO[];
  authenticated: boolean;
  initialProductId?: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>(TABS[1]);
  const [slots, setSlots] = useState<Record<string, ProductDTO | null>>(() => {
    const initial: Record<string, ProductDTO | null> = {};
    if (initialProductId) {
      const product = products.find((p) => p.id === initialProductId);
      if (product) initial[product.zone] = product;
    }
    return initial;
  });
  const [dragging, setDragging] = useState<ProductDTO | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [outfitName, setOutfitName] = useState("My outfit");
  const [isPublic, setIsPublic] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } })
  );

  const filledItems = useMemo(
    () => Object.values(slots).filter((p): p is ProductDTO => Boolean(p)),
    [slots]
  );
  const totalValue = useMemo(() => filledItems.reduce((sum, p) => sum + p.price, 0), [filledItems]);
  const compatibility = useMemo(() => compatibilityScore(filledItems), [filledItems]);

  const tabProducts = useMemo(
    () => products.filter((p) => activeTab.zones.includes(p.zone)),
    [products, activeTab]
  );

  function placeProduct(product: ProductDTO) {
    setSlots((s) => ({ ...s, [product.zone]: product }));
  }

  function clearSlot(zone: string) {
    setSlots((s) => ({ ...s, [zone]: null }));
  }

  function onDragStart(e: DragStartEvent) {
    setDragging((e.active.data.current as { product: ProductDTO })?.product ?? null);
  }

  function onDragEnd(e: DragEndEvent) {
    setDragging(null);
    const product = (e.active.data.current as { product: ProductDTO })?.product;
    const overZone = e.over?.id as string | undefined;
    if (!product || !overZone) return;
    if (overZone !== product.zone) return;
    placeProduct(product);
  }

  async function saveOutfit() {
    if (!authenticated) {
      router.push("/login?callbackUrl=/build");
      return;
    }
    setSaving(true);
    setSaveError(null);
    const items = Object.entries(slots)
      .filter(([, p]) => p)
      .map(([zone, p]) => ({ productId: p!.id, zone }));

    const res = await fetch("/api/outfits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: outfitName, isPublic, items }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setSaveError(data.error ?? "Could not save outfit.");
      return;
    }
    const data = await res.json();
    router.push(`/outfit/${data.outfit.id}`);
  }

  return (
    <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Sidebar: tabs + item grid */}
        <div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-line pb-3">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "shrink-0 border px-4 py-2 text-xs font-medium uppercase tracking-[0.1em] transition-colors",
                  activeTab.key === tab.key
                    ? "border-ink bg-ink text-paper"
                    : "border-line text-ink-soft hover:border-ink hover:text-ink"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {tabProducts.map((product) => (
              <SidebarProduct key={product.id} product={product} onClick={() => placeProduct(product)} />
            ))}
            {tabProducts.length === 0 && (
              <p className="col-span-full py-10 text-center text-sm text-ink-faint">
                No pieces in this category yet.
              </p>
            )}
          </div>
        </div>

        {/* Canvas */}
        <div>
          <div className="sticky top-20 border border-line bg-paper-raised p-5">
            <p className="mb-4 text-xs font-medium uppercase tracking-[0.14em] text-ink-faint">
              Your outfit
            </p>

            <div className="flex flex-col gap-2">
              {MANNEQUIN_ZONES.map(({ zone, label }) => (
                <CanvasSlot key={zone} zone={zone} label={label} product={slots[zone] ?? null} onClear={() => clearSlot(zone)} />
              ))}
            </div>

            <p className="mb-2 mt-5 text-xs font-medium uppercase tracking-[0.14em] text-ink-faint">
              Accessories
            </p>
            <div className="grid grid-cols-2 gap-2">
              {ACCESSORY_ZONES.map(({ zone, label }) => (
                <CanvasSlot key={zone} zone={zone} label={label} product={slots[zone] ?? null} onClear={() => clearSlot(zone)} compact />
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-line-soft pt-4">
              <span className="text-xs uppercase tracking-[0.1em] text-ink-faint">Estimated value</span>
              <span className="font-display text-xl">{formatPrice(totalValue)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.1em] text-ink-faint">Style compatibility</span>
              <span className="text-sm font-semibold text-ink">
                {filledItems.length > 0 ? `${compatibility}%` : "—"}
              </span>
            </div>

            {!saveOpen ? (
              <Button
                className="mt-6 w-full"
                disabled={filledItems.length === 0}
                onClick={() => setSaveOpen(true)}
              >
                Save outfit
              </Button>
            ) : (
              <div className="mt-6 flex flex-col gap-3 border-t border-line-soft pt-4">
                <div>
                  <Label htmlFor="outfit-name">Outfit name</Label>
                  <Input id="outfit-name" value={outfitName} onChange={(e) => setOutfitName(e.target.value)} />
                </div>
                <label className="flex items-center gap-2 text-sm text-ink-soft">
                  <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="accent-ink" />
                  Share to community feed
                </label>
                {saveError && <p className="text-sm text-accent">{saveError}</p>}
                <Button onClick={saveOutfit} disabled={saving}>
                  {saving ? "Saving…" : "Confirm & save"}
                </Button>
              </div>
            )}
            {!authenticated && (
              <p className="mt-3 text-xs text-ink-faint">Sign in to save outfits to your profile.</p>
            )}
          </div>
        </div>
      </div>

      <DragOverlay>
        {dragging && (
          <div className="w-28 border border-ink bg-paper-raised p-1 shadow-lg">
            <div className="relative aspect-[3/4]">
              <Image src={dragging.image} alt="" fill unoptimized className="object-cover" />
            </div>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}

function SidebarProduct({ product, onClick }: { product: ProductDTO; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `product-${product.id}`,
    data: { product },
  });
  // dnd-kit attaches aria/event attributes only once mounted; spreading them
  // during the initial render would mismatch the server-rendered markup.
  const mounted = useMounted();

  return (
    <div
      ref={setNodeRef}
      {...(mounted ? listeners : undefined)}
      {...(mounted ? attributes : undefined)}
      className={cn(
        "group relative cursor-grab border border-line bg-paper-raised p-2 transition-opacity active:cursor-grabbing",
        isDragging && "opacity-30"
      )}
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-line-soft">
        <Image src={product.image} alt={product.name} fill unoptimized sizes="140px" className="object-cover" />
      </div>
      <p className="mt-2 truncate text-[11px] font-semibold uppercase tracking-[0.06em]">{product.brand}</p>
      <p className="truncate text-xs text-ink-soft">{formatPrice(product.price, product.currency)}</p>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        aria-label="Add to outfit"
        className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-paper text-ink opacity-0 shadow transition-opacity group-hover:opacity-100"
      >
        <Plus size={14} />
      </button>
      <div className="absolute left-3 top-3 text-ink-faint opacity-0 transition-opacity group-hover:opacity-100">
        <GripVertical size={14} />
      </div>
    </div>
  );
}

function CanvasSlot({
  zone,
  label,
  product,
  onClear,
  compact,
}: {
  zone: string;
  label: string;
  product: ProductDTO | null;
  onClear: () => void;
  compact?: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: zone });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex items-center gap-3 border border-dashed border-line px-3 py-2 transition-colors",
        isOver && "border-ink bg-line-soft",
        product && "border-solid",
        compact && "flex-col items-stretch gap-1 text-center"
      )}
    >
      {product ? (
        <>
          <div className={cn("relative shrink-0 overflow-hidden bg-line-soft", compact ? "aspect-[3/4] w-full" : "h-14 w-11")}>
            <Image src={product.image} alt={product.name} fill unoptimized sizes="80px" className="object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold uppercase tracking-[0.06em]">{product.brand}</p>
            <p className="truncate text-xs text-ink-soft">{formatPrice(product.price, product.currency)}</p>
          </div>
          <button onClick={onClear} aria-label={`Remove ${label}`} className="shrink-0 text-ink-faint hover:text-accent">
            <X size={14} />
          </button>
        </>
      ) : (
        <span className="w-full py-1.5 text-center text-xs uppercase tracking-[0.08em] text-ink-faint">
          {label}
        </span>
      )}
    </div>
  );
}
