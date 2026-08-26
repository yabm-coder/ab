"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { BRAND_CATEGORIES, INDUSTRIES, COLLAB_TYPE_LABELS, BUDGET_RANGES } from "@/lib/constants";

export function FilterBar({ locations }: { locations: string[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/brands?${params.toString()}`);
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <div>
        <Label htmlFor="filter-category">Categorie</Label>
        <Select
          id="filter-category"
          value={searchParams.get("category") ?? ""}
          onChange={(e) => update("category", e.target.value)}
        >
          <option value="">Alle categorieën</option>
          {BRAND_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Label htmlFor="filter-location">Locatie</Label>
        <Select
          id="filter-location"
          value={searchParams.get("location") ?? ""}
          onChange={(e) => update("location", e.target.value)}
        >
          <option value="">Alle locaties</option>
          {locations.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Label htmlFor="filter-industry">Branche</Label>
        <Select
          id="filter-industry"
          value={searchParams.get("industry") ?? ""}
          onChange={(e) => update("industry", e.target.value)}
        >
          <option value="">Alle branches</option>
          {INDUSTRIES.map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Label htmlFor="filter-budget">Budget</Label>
        <Select
          id="filter-budget"
          value={searchParams.get("budget") ?? ""}
          onChange={(e) => update("budget", e.target.value)}
        >
          {BUDGET_RANGES.map((range) => (
            <option key={range.label} value={range.label}>
              {range.label}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Label htmlFor="filter-collab">Samenwerkingstype</Label>
        <Select
          id="filter-collab"
          value={searchParams.get("collab") ?? ""}
          onChange={(e) => update("collab", e.target.value)}
        >
          <option value="">Alle types</option>
          {Object.entries(COLLAB_TYPE_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </Select>
      </div>
      {searchParams.toString() && (
        <Button variant="ghost" size="sm" onClick={() => router.push("/brands")} className="self-end">
          Filters wissen
        </Button>
      )}
    </div>
  );
}
