import "server-only";
import { z } from "zod";
import { getAIClient, AI_MODEL } from "@/lib/ai/client";
import { STYLIST_PERSONA } from "@/lib/ai/prompts";
import type { Candidate, StyleRequest } from "@/lib/ai/types";

const selectionSchema = z.object({
  title: z.string().min(1).max(80),
  description: z.string().min(1).max(400),
  styleTags: z.array(z.string()).default([]),
  items: z
    .array(z.object({ candidateId: z.string() }))
    .min(1)
    .max(10),
});

export type OutfitSelection = z.infer<typeof selectionSchema>;

function describeRequest(request: StyleRequest): string {
  const bits: string[] = [];
  if (request.occasion) bits.push(`Occasion: ${request.occasion}`);
  if (request.styles.length) bits.push(`Style: ${request.styles.join(", ")}`);
  if (request.budget) bits.push(`Budget: ${request.budget} ${request.currency} max`);
  if (request.season) bits.push(`Season: ${request.season}`);
  if (request.preferredBrands.length) bits.push(`Prefer brands: ${request.preferredBrands.join(", ")}`);
  if (request.excludedBrands.length) bits.push(`Avoid brands: ${request.excludedBrands.join(", ")}`);
  if (request.colors.length) bits.push(`Colors: ${request.colors.join(", ")}`);
  if (request.gender) bits.push(`Gender: ${request.gender}`);
  if (request.useWardrobe) bits.push(`Use the user's own wardrobe pieces where they fit ("YOUR WARDROBE" candidates).`);
  return bits.join("\n") || "No specific constraints given — use good judgement.";
}

function describeCandidates(candidates: Candidate[]): string {
  const byZone = new Map<string, Candidate[]>();
  for (const c of candidates) {
    const list = byZone.get(c.zone) ?? [];
    list.push(c);
    byZone.set(c.zone, list);
  }
  const lines: string[] = [];
  for (const [zone, items] of byZone) {
    lines.push(`\n${zone.toUpperCase()}:`);
    for (const c of items) {
      const tag = c.source === "wardrobe" ? "YOUR WARDROBE" : "STYLEMATCH";
      lines.push(
        `  ${c.candidateId} — [${tag}] ${c.brand} ${c.name}, ${c.color}, €${c.price}${
          c.styleTags.length ? `, tags: ${c.styleTags.join("/")}` : ""
        }`
      );
    }
  }
  return lines.join("\n");
}

export async function selectOutfit(
  request: StyleRequest,
  candidates: Candidate[]
): Promise<OutfitSelection> {
  if (candidates.length === 0) {
    throw new Error("No candidate products available to build an outfit from");
  }

  const client = getAIClient();
  const candidateIds = candidates.map((c) => c.candidateId);

  const SELECT_TOOL = {
    name: "select_outfit",
    description:
      "Build a complete outfit by choosing ONLY from the provided candidate ids. Never invent an id.",
    input_schema: {
      type: "object" as const,
      properties: {
        title: { type: "string", description: "Short outfit name, e.g. 'Quiet Luxury Date Night'" },
        description: {
          type: "string",
          description:
            "1-2 sentences, personal-stylist tone, explaining the key choice (e.g. an anchor piece or how it stays in budget).",
        },
        styleTags: { type: "array", items: { type: "string" } },
        items: {
          type: "array",
          minItems: 1,
          maxItems: 10,
          items: {
            type: "object",
            properties: {
              candidateId: { type: "string", enum: candidateIds },
            },
            required: ["candidateId"],
          },
          description: "One item per outfit slot — don't pick two items for the same zone.",
        },
      },
      required: ["title", "description", "items"],
    },
  };

  const message = await client.messages.create({
    model: AI_MODEL,
    max_tokens: 1024,
    system: STYLIST_PERSONA,
    tools: [SELECT_TOOL],
    tool_choice: { type: "tool", name: "select_outfit" },
    messages: [
      {
        role: "user",
        content: `Build one outfit for this request:\n${describeRequest(request)}\n\nAvailable pieces (pick candidate ids only from this list; a real outfit doesn't need every category — e.g. summer looks skip outerwear):\n${describeCandidates(candidates)}`,
      },
    ],
  });

  const toolUse = message.content.find((b) => b.type === "tool_use");
  if (!toolUse || toolUse.type !== "tool_use") {
    throw new Error("AI did not return an outfit selection");
  }

  return selectionSchema.parse(toolUse.input);
}
