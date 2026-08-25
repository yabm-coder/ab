"use client";

import { useRouter, usePathname } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { cn } from "@/lib/utils";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

type Facet = { slug: string; name: string };

export function DiscoverFilters({
  brands,
  categories,
  styles,
  colors,
  current,
}: {
  brands: Facet[];
  categories: Facet[];
  styles: Facet[];
  colors: string[];
  current: {
    brands: string[];
    categories: string[];
    styles: string[];
    colors: string[];
    gender: string;
    tier: string;
    minPrice: string;
    maxPrice: string;
    trending: boolean;
    isNew: boolean;
    q: string;
  };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [minPrice, setMinPrice] = useState(current.minPrice);
  const [maxPrice, setMaxPrice] = useState(current.maxPrice);
  const [mobileOpen, setMobileOpen] = useState(false);

  // lock background scroll while the mobile filter sheet is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const applyParams = useCallback(
    (mutate: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams();
      if (current.q) params.set("q", current.q);
      if (current.brands.length) params.set("brands", current.brands.join(","));
      if (current.categories.length) params.set("categories", current.categories.join(","));
      if (current.styles.length) params.set("styles", current.styles.join(","));
      if (current.colors.length) params.set("colors", current.colors.join(","));
      if (current.gender !== "all") params.set("gender", current.gender);
      if (current.tier) params.set("tier", current.tier);
      if (current.minPrice) params.set("minPrice", current.minPrice);
      if (current.maxPrice) params.set("maxPrice", current.maxPrice);
      if (current.trending) params.set("trending", "true");
      if (current.isNew) params.set("new", "true");

      mutate(params);

      startTransition(() => {
        router.push(`${pathname}?${params.toString()}`);
      });
    },
    [current, pathname, router]
  );

  function toggleMulti(key: "brands" | "categories" | "styles" | "colors", value: string) {
    applyParams((params) => {
      const list = new Set((params.get(key) ?? "").split(",").filter(Boolean));
      if (list.has(value)) list.delete(value);
      else list.add(value);
      if (list.size) params.set(key, [...list].join(","));
      else params.delete(key);
    });
  }

  function setSingle(key: string, value: string) {
    applyParams((params) => {
      if (value && value !== "all") params.set(key, value);
      else params.delete(key);
    });
  }

  function toggleBool(key: string) {
    applyParams((params) => {
      if (params.get(key) === "true") params.delete(key);
      else params.set(key, "true");
    });
  }

  function submitPrice() {
    applyParams((params) => {
      if (minPrice) params.set("minPrice", minPrice);
      else params.delete("minPrice");
      if (maxPrice) params.set("maxPrice", maxPrice);
      else params.delete("maxPrice");
    });
  }

  function clearAll() {
    startTransition(() => router.push(pathname));
  }

  const hasFilters =
    current.brands.length ||
    current.categories.length ||
    current.styles.length ||
    current.colors.length ||
    current.gender !== "all" ||
    current.tier ||
    current.minPrice ||
    current.maxPrice ||
    current.trending ||
    current.isNew;

  const clearButton = Boolean(hasFilters) && (
    <button onClick={clearAll} className="flex items-center gap-1 text-xs text-ink-faint hover:text-ink">
      <X size={12} /> Clear
    </button>
  );

  const filterContent = (
    <>
      <div className="hidden items-center justify-between lg:flex">
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">Filters</span>
        {clearButton}
      </div>

      <FilterGroup label="Quick">
        <div className="flex flex-wrap gap-2">
          <Chip active={current.trending} onClick={() => toggleBool("trending")}>
            Trending
          </Chip>
          <Chip active={current.isNew} onClick={() => toggleBool("new")}>
            New
          </Chip>
          <Chip active={current.tier === "luxury"} onClick={() => setSingle("tier", current.tier === "luxury" ? "" : "luxury")}>
            Designer
          </Chip>
          <Chip active={current.tier === "budget"} onClick={() => setSingle("tier", current.tier === "budget" ? "" : "budget")}>
            Budget
          </Chip>
        </div>
      </FilterGroup>

      <FilterGroup label="Gender">
        <div className="flex flex-wrap gap-2">
          {["all", "women", "men", "unisex"].map((g) => (
            <Chip key={g} active={current.gender === g} onClick={() => setSingle("gender", g)}>
              {g[0].toUpperCase() + g.slice(1)}
            </Chip>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label="Category">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Chip key={c.slug} active={current.categories.includes(c.slug)} onClick={() => toggleMulti("categories", c.slug)}>
              {c.name}
            </Chip>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label="Style">
        <div className="flex flex-wrap gap-2">
          {styles.map((s) => (
            <Chip key={s.slug} active={current.styles.includes(s.slug)} onClick={() => toggleMulti("styles", s.slug)}>
              {s.name}
            </Chip>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label="Brand">
        <div className="flex max-h-56 flex-col gap-1.5 overflow-y-auto pr-1">
          {brands.map((b) => (
            <label key={b.slug} className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft hover:text-ink">
              <input
                type="checkbox"
                checked={current.brands.includes(b.slug)}
                onChange={() => toggleMulti("brands", b.slug)}
                className="accent-ink"
              />
              {b.name}
            </label>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label="Color">
        <div className="flex flex-wrap gap-2">
          {colors.map((c) => (
            <Chip key={c} active={current.colors.includes(c)} onClick={() => toggleMulti("colors", c)}>
              {c}
            </Chip>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label="Price (EUR)">
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            onBlur={submitPrice}
            className="w-full border border-line bg-paper-raised px-3 py-1.5 text-sm outline-none focus:border-ink"
          />
          <span className="text-ink-faint">–</span>
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            onBlur={submitPrice}
            className="w-full border border-line bg-paper-raised px-3 py-1.5 text-sm outline-none focus:border-ink"
          />
        </div>
      </FilterGroup>
    </>
  );

  return (
    <>
      {/* Mobile trigger */}
      <div className="mb-6 lg:hidden">
        <button
          onClick={() => setMobileOpen(true)}
          className="flex items-center gap-2 border border-line px-4 py-2 text-xs font-medium uppercase tracking-[0.1em] text-ink"
        >
          <SlidersHorizontal size={14} strokeWidth={1.5} />
          Filters
          {Boolean(hasFilters) && <span className="h-1.5 w-1.5 rounded-full bg-accent" />}
        </button>
      </div>

      {/* Desktop sidebar */}
      <aside className={cn("hidden flex-col gap-8 lg:flex", isPending && "opacity-60")}>
        {filterContent}
      </aside>

      {/* Mobile sheet */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close filters"
            className="absolute inset-0 bg-ink/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col border-t border-line bg-paper animate-fade-in-up">
            <div className="flex items-center justify-between border-b border-line-soft px-5 py-4">
              <span className="text-sm font-semibold uppercase tracking-[0.14em] text-ink">Filters</span>
              <div className="flex items-center gap-4">
                {clearButton}
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close filters"
                  className="flex h-8 w-8 items-center justify-center text-ink-soft hover:text-ink"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-8 overflow-y-auto px-5 py-6">{filterContent}</div>
            <div className="border-t border-line-soft p-4">
              <Button className="w-full" onClick={() => setMobileOpen(false)}>
                Show results
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.12em] text-ink-faint">{label}</p>
      {children}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "border px-3 py-1.5 text-xs uppercase tracking-[0.06em] transition-colors",
        active ? "border-ink bg-ink text-paper" : "border-line text-ink-soft hover:border-ink hover:text-ink"
      )}
    >
      {children}
    </button>
  );
}
