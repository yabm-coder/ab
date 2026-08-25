import { prisma } from "@/lib/prisma";
import { getProducts } from "@/lib/products";
import { getWardrobeBuilderItems } from "@/lib/wardrobe";
import type { StyleRequest, Candidate } from "@/lib/ai/types";
import type { ProductDTO } from "@/lib/types";

const CORE_ZONES = ["outerwear", "top", "dress", "bottom", "shoes"];
const ACCESSORY_ZONES = ["bag", "watch", "jewelry", "eyewear", "headwear", "accessory"];

const CORE_PER_ZONE = 8;
const ACCESSORY_PER_ZONE = 4;

function toCandidate(p: ProductDTO): Candidate {
  return {
    candidateId: `catalog:${p.id}`,
    source: "catalog",
    refId: p.id,
    zone: p.zone,
    brand: p.brand,
    name: p.name,
    price: p.price,
    color: p.color,
    styleTags: p.styleTags,
  };
}

/**
 * Builds the candidate pool the AI is allowed to choose from — real catalog
 * products (optionally filtered by the parsed style request) plus, when
 * requested, the signed-in user's own wardrobe. Nothing here is invented:
 * every candidate maps 1:1 to a real Product or WardrobeItem row, and the
 * returned map is what generate-outfit later validates the AI's picks
 * against. Runs a small, fixed number of queries regardless of how many
 * zones exist — no per-zone round trips.
 */
export async function buildCandidatePool(
  request: StyleRequest,
  userId: string | null
): Promise<{ candidates: Candidate[]; byId: Map<string, Candidate> }> {
  const zones = [...CORE_ZONES, ...ACCESSORY_ZONES];

  const filtered = await getProducts({
    zones,
    styleSlugs: request.styles.length ? request.styles : undefined,
    brandSlugs: request.preferredBrands.length ? request.preferredBrands : undefined,
    colors: request.colors.length ? request.colors : undefined,
    gender: request.gender ?? undefined,
    maxPrice: request.budget ?? undefined,
    limit: zones.length * CORE_PER_ZONE,
  });

  const byZone = new Map<string, ProductDTO[]>();
  for (const p of filtered) {
    if (request.excludedBrands.includes(p.brandSlug)) continue;
    const cap = CORE_ZONES.includes(p.zone) ? CORE_PER_ZONE : ACCESSORY_PER_ZONE;
    const list = byZone.get(p.zone) ?? [];
    if (list.length < cap) {
      list.push(p);
      byZone.set(p.zone, list);
    }
  }

  // If a preferred-brand/style/price filter starved a core zone entirely
  // (e.g. "Prada only" won't have many accessories), backfill a few
  // unfiltered options in one extra query so the AI still has something to
  // work with for that slot.
  const emptyCoreZones = CORE_ZONES.filter((z) => !byZone.get(z)?.length);
  if (emptyCoreZones.length) {
    const fallback = await getProducts({
      zones: emptyCoreZones,
      maxPrice: request.budget ?? undefined,
      gender: request.gender ?? undefined,
      limit: emptyCoreZones.length * 4,
    });
    for (const p of fallback) {
      if (request.excludedBrands.includes(p.brandSlug)) continue;
      const list = byZone.get(p.zone) ?? [];
      if (list.length < CORE_PER_ZONE) {
        list.push(p);
        byZone.set(p.zone, list);
      }
    }
  }

  const candidates: Candidate[] = [...byZone.values()].flat().map(toCandidate);

  if (request.useWardrobe && userId) {
    const wardrobeItems = await getWardrobeBuilderItems(userId);
    // Cap per zone like catalog candidates — a large wardrobe shouldn't blow
    // up the prompt sent to the model.
    const wardrobeByZone = new Map<string, number>();
    for (const w of wardrobeItems) {
      const cap = CORE_ZONES.includes(w.zone) ? CORE_PER_ZONE : ACCESSORY_PER_ZONE;
      const count = wardrobeByZone.get(w.zone) ?? 0;
      if (count >= cap) continue;
      wardrobeByZone.set(w.zone, count + 1);
      candidates.push({
        candidateId: `wardrobe:${w.id}`,
        source: "wardrobe",
        refId: w.id,
        zone: w.zone,
        brand: w.brand,
        name: w.name,
        price: w.price,
        color: w.color,
        styleTags: w.styleTags,
      });
    }
  }

  return { candidates, byId: new Map(candidates.map((c) => [c.candidateId, c])) };
}

/** Cross-references free-text tokens against real brand/style slugs so the AI request only ever filters on things that exist. */
export async function resolveKnownSlugs(names: string[], table: "brand" | "style"): Promise<string[]> {
  if (!names.length) return [];
  const normalized = names.map((n) =>
    n.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
  );
  if (table === "brand") {
    const rows = await prisma.brand.findMany({ where: { slug: { in: normalized } }, select: { slug: true } });
    return rows.map((r) => r.slug);
  }
  const rows = await prisma.style.findMany({ where: { slug: { in: normalized } }, select: { slug: true } });
  return rows.map((r) => r.slug);
}
