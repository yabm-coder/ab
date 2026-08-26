import type { Brand, CreatorProfile } from "@prisma/client";
import { toList } from "@/lib/list";
import { COLLAB_TYPE_LABELS } from "@/lib/constants";

export type BrandMatch = {
  brand: Brand;
  score: number;
  reasons: string[];
};

/**
 * Simple, transparent rule-based matching between a creator profile and a
 * brand. This is intentionally not "AI" — it's a deterministic scoring
 * function so creators can always see exactly why a brand was suggested.
 */
export function scoreBrandForProfile(profile: CreatorProfile, brand: Brand): BrandMatch {
  const reasons: string[] = [];
  let score = 0;

  const targetNiches = toList(brand.targetNiches);
  const contentCategories = toList(profile.contentCategories);
  const desiredCollabs = toList(profile.desiredCollaborations);
  const brandCollabs = toList(brand.collaborationTypes);

  if (targetNiches.includes(profile.niche)) {
    score += 40;
    reasons.push(`Past bij jouw niche (${profile.niche})`);
  }

  if (contentCategories.length > 0 && targetNiches.includes(brand.category)) {
    score += 15;
    reasons.push(`Sluit aan op jouw contentcategorieën`);
  }

  const collabOverlap = brandCollabs.filter((c) => desiredCollabs.includes(c));
  if (collabOverlap.length > 0) {
    score += 25;
    const labels = collabOverlap
      .map((key) => COLLAB_TYPE_LABELS[key as keyof typeof COLLAB_TYPE_LABELS])
      .filter(Boolean);
    reasons.push(`Biedt jouw gewenste samenwerkingstype (${labels.join(", ")})`);
  }

  if (profile.location && brand.location === profile.location) {
    score += 10;
    reasons.push(`Actief in jouw regio (${brand.location})`);
  }

  if (profile.followers >= 5000 && brand.budgetMax >= 500) {
    score += 10;
    reasons.push("Budget past bij jouw bereik");
  }

  if (reasons.length === 0) {
    reasons.push("Kan interessant zijn om je netwerk te verbreden");
    score = 5;
  }

  return { brand, score: Math.min(score, 100), reasons };
}

export function rankBrandsForProfile(profile: CreatorProfile, brands: Brand[]): BrandMatch[] {
  return brands
    .map((brand) => scoreBrandForProfile(profile, brand))
    .sort((a, b) => b.score - a.score);
}

/** Brands considered a genuine "match" (used for dashboard stats/counters). */
export const MATCH_THRESHOLD = 30;
