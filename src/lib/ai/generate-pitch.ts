import type { Brand, CreatorProfile, CollaborationType } from "@prisma/client";
import { toList } from "@/lib/list";
import { COLLAB_TYPE_LABELS } from "@/lib/constants";
import { generateDemoPitch } from "./demo-pitch";

export type PitchTone = "professional" | "enthusiastic" | "casual";

export type GeneratePitchInput = {
  profile: CreatorProfile;
  brand: Brand;
  collaborationType: CollaborationType;
  tone?: PitchTone;
};

export type GeneratePitchResult = {
  content: string;
  source: "ai" | "demo";
};

const TONE_INSTRUCTIONS: Record<PitchTone, string> = {
  professional: "Schrijf in een professionele, zakelijke maar warme toon.",
  enthusiastic: "Schrijf enthousiast en energiek, maar blijf geloofwaardig.",
  casual: "Schrijf in een ontspannen, persoonlijke toon alsof je een bekende aanschrijft.",
};

function buildPrompt({ profile, brand, collaborationType, tone = "professional" }: GeneratePitchInput) {
  const contentCategories = toList(profile.contentCategories).join(", ") || "diverse content";
  const desiredCollabs = toList(profile.desiredCollaborations)
    .map((key) => COLLAB_TYPE_LABELS[key as CollaborationType] ?? key)
    .join(", ");

  return `Je schrijft een korte, persoonlijke outreach-pitch (in het Nederlands) namens een content creator die een merk wil benaderen voor een samenwerking. De creator verstuurt dit bericht zelf na controle — schrijf dus geen dingen die niet kloppen.

CREATORPROFIEL
- Naam: ${profile.fullName} (creatornaam: ${profile.creatorName})
- Niche: ${profile.niche}
- Locatie: ${profile.location}
- Volgers: ${profile.followers}
- Gemiddelde views: ${profile.avgViews}
- Engagement rate: ${profile.engagementRate}%
- Doelgroep: ${profile.targetAudience || "niet gespecificeerd"}
- Contentcategorieën: ${contentCategories}
- Gewenste samenwerkingen: ${desiredCollabs || "niet gespecificeerd"}

MERK
- Naam: ${brand.name}
- Categorie: ${brand.category}
- Branche: ${brand.industry}
- Beschrijving: ${brand.description}
- Locatie: ${brand.location}
- Indicatief budget: €${brand.budgetMin} - €${brand.budgetMax}

SAMENWERKINGSTYPE: ${COLLAB_TYPE_LABELS[collaborationType]}

TOON: ${TONE_INSTRUCTIONS[tone]}

Schrijf een pitch van 120-180 woorden inclusief een korte onderwerpregel, aanhef, kern (waarom de creator bij het merk past en wat die voorstelt), en een korte afsluiting met ondertekening. Gebruik geen placeholders zoals [naam] — gebruik de echte gegevens hierboven. Geef alleen de pitchtekst terug, zonder extra uitleg.`;
}

export async function generatePitch(input: GeneratePitchInput): Promise<GeneratePitchResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return { content: generateDemoPitch(input), source: "demo" };
  }

  try {
    const { default: Anthropic } = await import("@anthropic-ai/sdk");
    const client = new Anthropic({ apiKey });

    const message = await client.messages.create({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5",
      max_tokens: 600,
      messages: [{ role: "user", content: buildPrompt(input) }],
    });

    const textBlock = message.content.find((block) => block.type === "text");
    const content = textBlock && "text" in textBlock ? textBlock.text.trim() : "";

    if (!content) {
      return { content: generateDemoPitch(input), source: "demo" };
    }

    return { content, source: "ai" };
  } catch (error) {
    console.error("AI pitch generation failed, falling back to demo pitch:", error);
    return { content: generateDemoPitch(input), source: "demo" };
  }
}
