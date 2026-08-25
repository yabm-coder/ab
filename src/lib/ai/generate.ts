import "server-only";
import { prisma } from "@/lib/prisma";
import { extractStyleRequest } from "@/lib/ai/extractStyleRequest";
import { selectOutfit } from "@/lib/ai/selectOutfit";
import { buildCandidatePool } from "@/lib/ai/candidates";
import { computeCompatibility } from "@/lib/outfit-scoring";
import { AIConfigError } from "@/lib/ai/client";
import type { BuilderItem } from "@/lib/types";
import type { StyleRequest } from "@/lib/ai/types";

export class AIGenerationError extends Error {}

export type GeneratedOutfit = {
  title: string;
  description: string;
  styleTags: string[];
  items: BuilderItem[];
  totalPrice: number;
  currency: string;
  budget: number | null;
  compatibility: number;
  request: StyleRequest;
};

const MAX_ITEMS = 10;

/**
 * Full pipeline: prompt -> style understanding -> real-candidate retrieval ->
 * AI selection -> server-side validation against the database. The AI's
 * output is never trusted as-is — every id is re-verified to exist (and, for
 * wardrobe items, to belong to `userId`) before anything is returned, let
 * alone saved.
 */
export async function generateOutfit(prompt: string, userId: string | null): Promise<GeneratedOutfit> {
  const trimmed = prompt.trim();
  if (!trimmed) throw new AIGenerationError("Tell us what you're looking for.");

  let request: StyleRequest;
  try {
    request = await extractStyleRequest(trimmed);
  } catch (e) {
    if (e instanceof AIConfigError) throw e;
    console.error("AI style-request extraction failed:", e);
    throw new AIGenerationError("We couldn't understand that request. Try rephrasing it.", { cause: e });
  }
  if (!userId) request.useWardrobe = false;

  const { candidates, byId } = await buildCandidatePool(request, userId);
  if (candidates.length === 0) {
    throw new AIGenerationError("We couldn't find any pieces matching that request.");
  }

  const selection = await (async () => {
    try {
      return await selectOutfit(request, candidates);
    } catch (e) {
      if (e instanceof AIConfigError) throw e;
      console.error("AI outfit selection failed:", e);
      throw new AIGenerationError("We couldn't create your outfit right now.", { cause: e });
    }
  })();

  // --- Validate the AI's picks against real data. Never trust the model's
  // own ids, prices, or claims — only what we re-fetch here. ---
  const usedZones = new Set<string>();
  const seenIds = new Set<string>();
  const validPicks = selection.items.filter((pick) => {
    if (seenIds.has(pick.candidateId)) return false;
    const candidate = byId.get(pick.candidateId);
    if (!candidate) return false; // not in the pool we actually offered — reject
    if (usedZones.has(candidate.zone)) return false; // one item per zone
    seenIds.add(pick.candidateId);
    usedZones.add(candidate.zone);
    return true;
  });

  if (validPicks.length === 0) {
    throw new AIGenerationError("We couldn't put together a valid outfit. Try again.");
  }

  const productIds = validPicks
    .map((p) => byId.get(p.candidateId)!)
    .filter((c) => c.source === "catalog")
    .map((c) => c.refId);
  const wardrobeIds = validPicks
    .map((p) => byId.get(p.candidateId)!)
    .filter((c) => c.source === "wardrobe")
    .map((c) => c.refId);

  const [products, wardrobeItems] = await Promise.all([
    productIds.length
      ? prisma.product.findMany({
          where: { id: { in: productIds } },
          include: { brand: true, category: true, styles: { include: { style: true } } },
        })
      : [],
    wardrobeIds.length
      ? prisma.wardrobeItem.findMany({ where: { id: { in: wardrobeIds } } })
      : [],
  ]);

  // Defense in depth: even though the candidate pool was already scoped to
  // this user's wardrobe, re-confirm ownership on the authoritative rows
  // before returning anything.
  if (wardrobeItems.some((w) => w.userId !== userId)) {
    throw new AIGenerationError("Something went wrong validating your wardrobe items.");
  }

  const productById = new Map(products.map((p) => [p.id, p]));
  const wardrobeById = new Map(wardrobeItems.map((w) => [w.id, w]));

  const items: BuilderItem[] = [];
  const styleTagSets: string[][] = [];

  for (const pick of validPicks) {
    const candidate = byId.get(pick.candidateId)!;
    if (candidate.source === "catalog") {
      const p = productById.get(candidate.refId);
      if (!p) continue; // vanished between candidate build and now — skip, don't fake it
      items.push({
        id: p.id,
        source: "catalog",
        name: p.name,
        brand: p.brand.name,
        price: p.price,
        currency: p.currency,
        color: p.color,
        image: p.imageUrl,
        zone: p.category.zone,
        styleTags: p.styles.map((s) => s.style.slug),
      });
      styleTagSets.push(p.styles.map((s) => s.style.slug));
    } else {
      const w = wardrobeById.get(candidate.refId);
      if (!w) continue;
      items.push({
        id: w.id,
        source: "wardrobe",
        name: candidate.name,
        brand: w.brand,
        price: w.price ?? 0,
        currency: "EUR",
        color: w.color,
        image: w.imageUrl,
        zone: candidate.zone,
        styleTags: [],
      });
      styleTagSets.push([]);
    }
  }

  if (items.length === 0) {
    throw new AIGenerationError("We couldn't put together a valid outfit. Try again.");
  }

  const totalPrice = Math.round(items.reduce((sum, i) => sum + i.price, 0) * 100) / 100;
  const compatibility = computeCompatibility(styleTagSets);

  return {
    title: selection.title.slice(0, 80),
    description: selection.description.slice(0, 400),
    styleTags: selection.styleTags.slice(0, 8),
    items: items.slice(0, MAX_ITEMS),
    totalPrice,
    currency: "EUR",
    budget: request.budget,
    compatibility,
    request,
  };
}
