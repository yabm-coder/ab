import "server-only";

import Anthropic from "@anthropic-ai/sdk";
import type {
  AIProvider,
  AnalyzeInquiryInput,
  GenerateQuoteInput,
  InquiryAnalysis,
  QuoteDraft,
} from "./types";
import { extractJsonObject } from "./json";

const MODEL = "claude-opus-5";

export class AnthropicAIProvider implements AIProvider {
  readonly id = "anthropic" as const;
  private client: Anthropic;

  constructor(apiKey: string) {
    // De API-key komt uit een server-only environment variable en wordt
    // nooit naar de browser gestuurd (zie src/lib/ai/index.ts).
    this.client = new Anthropic({ apiKey });
  }

  async analyzeInquiry({ rawText, companyTrade }: AnalyzeInquiryInput): Promise<InquiryAnalysis> {
    const system = `Je bent een AI-assistent voor Nederlandse installatiebedrijven (${companyTrade ?? "loodgieters, elektriciens, HVAC, dakdekkers, schilders"}).
Analyseer de binnenkomende klantaanvraag en antwoord UITSLUITEND met geldig JSON in dit exacte formaat, zonder uitleg eromheen:
{
  "summary": "korte samenvatting in het Nederlands",
  "detectedInfo": { "label": "waarde" },
  "missingInfo": ["ontbrekend gegeven 1", "..."],
  "suggestedQuestions": ["vraag 1", "..."],
  "suggestedTrade": "vakgebied, bv. Loodgieter"
}`;

    const response = await this.client.messages.create({
      model: MODEL,
      max_tokens: 2048,
      output_config: { effort: "medium" },
      system,
      messages: [{ role: "user", content: rawText }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("AI-provider gaf geen tekstantwoord terug.");
    }

    return extractJsonObject<InquiryAnalysis>(textBlock.text);
  }

  async generateQuote({
    rawText,
    analysis,
    companyName,
    companyTrade,
    vatRate,
  }: GenerateQuoteInput): Promise<QuoteDraft> {
    const system = `Je bent een AI-assistent die professionele Nederlandse offertes opstelt voor ${companyName}, een ${companyTrade ?? "installatiebedrijf"}.
Gebruik euro's, Nederlandse taal en realistische Nederlandse marktprijzen (excl. ${vatRate}% btw).
Antwoord UITSLUITEND met geldig JSON in dit exacte formaat, zonder uitleg eromheen:
{
  "title": "titel van de offerte",
  "introText": "professionele introductietekst voor de klant",
  "items": [{ "description": "...", "quantity": 1, "unit": "stuk", "unitPrice": 100 }],
  "notes": "eventuele opmerkingen/voorwaarden"
}`;

    const userContent = `Oorspronkelijke aanvraag van de klant:\n${rawText}\n\nAI-analyse:\n${JSON.stringify(analysis, null, 2)}`;

    const response = await this.client.messages.create({
      model: MODEL,
      max_tokens: 4096,
      output_config: { effort: "medium" },
      system,
      messages: [{ role: "user", content: userContent }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("AI-provider gaf geen tekstantwoord terug.");
    }

    return extractJsonObject<QuoteDraft>(textBlock.text);
  }
}
