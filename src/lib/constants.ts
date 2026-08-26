import type { CollaborationType, DealStatus, OutreachStatus, PlanTier } from "@prisma/client";

export const NICHES = [
  "Fashion & Beauty",
  "Fitness & Health",
  "Food & Lifestyle",
  "Travel",
  "Gaming & Tech",
  "Finance",
  "Home & Interior",
  "Parenting & Family",
  "Sustainability",
  "Comedy & Entertainment",
] as const;

export const BRAND_CATEGORIES = [
  "Fashion & Beauty",
  "Fitness & Health",
  "Food & Lifestyle",
  "Travel",
  "Gaming & Tech",
  "Finance",
  "Home & Interior",
  "Parenting & Family",
  "Sustainability",
  "Comedy & Entertainment",
] as const;

export const INDUSTRIES = [
  "E-commerce",
  "D2C merk",
  "Retail",
  "SaaS",
  "Marketplace",
  "Horeca",
  "Reizen",
  "Financiële diensten",
] as const;

export const COLLAB_TYPE_LABELS: Record<CollaborationType, string> = {
  UGC: "UGC",
  INSTAGRAM: "Instagram",
  TIKTOK: "TikTok",
  PRODUCT_REVIEW: "Product review",
  AFFILIATE: "Affiliate",
  OTHER: "Andere samenwerking",
};

export const OUTREACH_STATUS_LABELS: Record<OutreachStatus, string> = {
  SAVED: "Opgeslagen",
  PITCH_READY: "Pitch klaar",
  CONTACTED: "Benaderd",
  REPLIED: "Reactie ontvangen",
  NEGOTIATING: "In onderhandeling",
  WON: "Gewonnen",
  LOST: "Verloren",
};

export const OUTREACH_STATUS_ORDER: OutreachStatus[] = [
  "SAVED",
  "PITCH_READY",
  "CONTACTED",
  "REPLIED",
  "NEGOTIATING",
  "WON",
  "LOST",
];

export const OUTREACH_STATUS_STYLES: Record<OutreachStatus, string> = {
  SAVED: "bg-slate-100 text-slate-700 border-slate-200",
  PITCH_READY: "bg-indigo-50 text-indigo-700 border-indigo-200",
  CONTACTED: "bg-blue-50 text-blue-700 border-blue-200",
  REPLIED: "bg-cyan-50 text-cyan-700 border-cyan-200",
  NEGOTIATING: "bg-amber-50 text-amber-700 border-amber-200",
  WON: "bg-emerald-50 text-emerald-700 border-emerald-200",
  LOST: "bg-rose-50 text-rose-700 border-rose-200",
};

export const DEAL_STATUS_LABELS: Record<DealStatus, string> = {
  NEGOTIATING: "In onderhandeling",
  WON: "Gewonnen",
  LOST: "Verloren",
};

export const DEAL_STATUS_STYLES: Record<DealStatus, string> = {
  NEGOTIATING: "bg-amber-50 text-amber-700 border-amber-200",
  WON: "bg-emerald-50 text-emerald-700 border-emerald-200",
  LOST: "bg-rose-50 text-rose-700 border-rose-200",
};

export const PLAN_LABELS: Record<PlanTier, string> = {
  FREE: "Free",
  CREATOR: "Creator",
  PRO: "Pro",
};

export const PLAN_LIMITS: Record<PlanTier, { pitchesPerMonth: number | null; brandMatches: number | null }> = {
  FREE: { pitchesPerMonth: 5, brandMatches: 10 },
  CREATOR: { pitchesPerMonth: 50, brandMatches: null },
  PRO: { pitchesPerMonth: null, brandMatches: null },
};

export const BUDGET_RANGES = [
  { label: "Alle budgetten", min: 0, max: Number.MAX_SAFE_INTEGER },
  { label: "€0 - €250", min: 0, max: 250 },
  { label: "€250 - €750", min: 250, max: 750 },
  { label: "€750 - €2.000", min: 750, max: 2000 },
  { label: "€2.000+", min: 2000, max: Number.MAX_SAFE_INTEGER },
] as const;
