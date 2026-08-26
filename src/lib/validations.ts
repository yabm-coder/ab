import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Vul je naam in").max(100),
  email: z.string().trim().toLowerCase().email("Vul een geldig e-mailadres in"),
  password: z.string().min(8, "Gebruik minstens 8 tekens"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Vul een geldig e-mailadres in"),
  password: z.string().min(1, "Vul je wachtwoord in"),
});

export const creatorProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Vul je naam in").max(100),
  creatorName: z.string().trim().min(2, "Vul je creatornaam in").max(100),
  instagram: z.string().trim().max(100).optional().or(z.literal("")),
  tiktok: z.string().trim().max(100).optional().or(z.literal("")),
  website: z.string().trim().max(200).optional().or(z.literal("")),
  niche: z.string().trim().min(1, "Kies een niche"),
  location: z.string().trim().min(1, "Vul je locatie in").max(100),
  followers: z.number().int().min(0).max(1_000_000_000),
  avgViews: z.number().int().min(0).max(1_000_000_000),
  engagementRate: z.number().min(0).max(100),
  targetAudience: z.string().trim().max(500).optional().or(z.literal("")),
  contentCategories: z.array(z.string()).default([]),
  desiredBrands: z.string().trim().max(500).optional().or(z.literal("")),
  desiredCollaborations: z.array(z.string()).default([]),
});

export const generatePitchSchema = z.object({
  brandId: z.string().min(1),
  collaborationType: z.enum([
    "UGC",
    "INSTAGRAM",
    "TIKTOK",
    "PRODUCT_REVIEW",
    "AFFILIATE",
    "OTHER",
  ]),
  tone: z.enum(["professional", "enthusiastic", "casual"]).optional(),
});

export const outreachUpdateSchema = z.object({
  outreachId: z.string().min(1),
  status: z
    .enum(["SAVED", "PITCH_READY", "CONTACTED", "REPLIED", "NEGOTIATING", "WON", "LOST"])
    .optional(),
  notes: z.string().max(2000).optional(),
  lastContactAt: z.string().optional().or(z.literal("")),
  nextFollowUpAt: z.string().optional().or(z.literal("")),
  dealValue: z.number().int().min(0).optional(),
});

export const dealSchema = z.object({
  brandId: z.string().min(1, "Kies een merk"),
  status: z.enum(["NEGOTIATING", "WON", "LOST"]),
  value: z.number().int().min(0, "Vul een geldig bedrag in"),
  dealDate: z.string().min(1, "Vul een datum in"),
  description: z.string().max(500).optional().or(z.literal("")),
});

export const settingsSchema = z.object({
  name: z.string().trim().min(2, "Vul je naam in").max(100),
  email: z.string().trim().toLowerCase().email("Vul een geldig e-mailadres in"),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Vul je huidige wachtwoord in"),
    newPassword: z.string().min(8, "Gebruik minstens 8 tekens"),
  })
  .strict();
