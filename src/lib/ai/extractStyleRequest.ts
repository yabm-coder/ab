import "server-only";
import { z } from "zod";
import { getAIClient, AI_MODEL } from "@/lib/ai/client";
import { STYLIST_PERSONA } from "@/lib/ai/prompts";
import { resolveKnownSlugs } from "@/lib/ai/candidates";
import type { StyleRequest } from "@/lib/ai/types";

const extractedSchema = z.object({
  occasion: z.string().nullable().default(null),
  styles: z.array(z.string()).default([]),
  budget: z.number().positive().nullable().default(null),
  season: z.string().nullable().default(null),
  preferredBrands: z.array(z.string()).default([]),
  excludedBrands: z.array(z.string()).default([]),
  colors: z.array(z.string()).default([]),
  useWardrobe: z.boolean().default(false),
  gender: z.enum(["men", "women", "unisex"]).nullable().default(null),
});

const EXTRACT_TOOL = {
  name: "extract_style_request",
  description: "Extract a structured styling brief from the user's free-text outfit request.",
  input_schema: {
    type: "object" as const,
    properties: {
      occasion: { type: ["string", "null"], description: "e.g. 'date', 'office', 'weekend'" },
      styles: {
        type: "array",
        items: { type: "string" },
        description: "Style keywords mentioned or implied, e.g. 'quiet luxury', 'streetwear', 'minimal'",
      },
      budget: { type: ["number", "null"], description: "Max total budget in the request's currency, if any" },
      season: { type: ["string", "null"], description: "'spring' | 'summer' | 'autumn' | 'winter', if implied" },
      preferredBrands: { type: "array", items: { type: "string" }, description: "Brand names the user wants included" },
      excludedBrands: { type: "array", items: { type: "string" }, description: "Brand names the user wants avoided" },
      colors: { type: "array", items: { type: "string" }, description: "Color words mentioned, e.g. 'black', 'white'" },
      useWardrobe: {
        type: "boolean",
        description: "True if the user references their own clothes ('my', 'mine', a specific owned item)",
      },
      gender: { type: ["string", "null"], enum: ["men", "women", "unisex", null] },
    },
    required: ["occasion", "styles", "budget", "season", "preferredBrands", "excludedBrands", "colors", "useWardrobe", "gender"],
  },
};

export async function extractStyleRequest(prompt: string): Promise<StyleRequest> {
  const client = getAIClient();

  const message = await client.messages.create({
    model: AI_MODEL,
    max_tokens: 512,
    system: STYLIST_PERSONA,
    tools: [EXTRACT_TOOL],
    tool_choice: { type: "tool", name: "extract_style_request" },
    messages: [{ role: "user", content: prompt.slice(0, 500) }],
  });

  const toolUse = message.content.find((b) => b.type === "tool_use");
  if (!toolUse || toolUse.type !== "tool_use") {
    throw new Error("AI did not return a structured style request");
  }

  const parsed = extractedSchema.safeParse(toolUse.input);
  const extracted = parsed.success
    ? parsed.data
    : extractedSchema.parse({});

  const [preferredBrands, excludedBrands, styles] = await Promise.all([
    resolveKnownSlugs(extracted.preferredBrands, "brand"),
    resolveKnownSlugs(extracted.excludedBrands, "brand"),
    resolveKnownSlugs(extracted.styles, "style"),
  ]);

  return {
    occasion: extracted.occasion,
    styles,
    budget: extracted.budget,
    currency: "EUR",
    season: extracted.season,
    preferredBrands,
    excludedBrands,
    colors: extracted.colors,
    useWardrobe: extracted.useWardrobe,
    gender: extracted.gender,
  };
}
