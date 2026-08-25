import "server-only";

import type {
  AIProvider,
  AnalyzeInquiryInput,
  GenerateQuoteInput,
  InquiryAnalysis,
  QuoteDraft,
} from "./types";
import { extractJsonObject } from "./json";

const MODEL = "gpt-4o-mini";
const API_URL = "https://api.openai.com/v1/chat/completions";

// Losse fetch-implementatie i.p.v. de OpenAI SDK: dit is een alternatieve
// provider naast Anthropic, geen extra dependency nodig voor dit smalle gebruik.
export class OpenAIProvider implements AIProvider {
  readonly id = "openai" as const;
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private async chatJson(system: string, user: string): Promise<string> {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`OpenAI API-fout (${res.status}): ${errorText}`);
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("AI-provider gaf geen tekstantwoord terug.");
    }
    return content;
  }

  async analyzeInquiry({ rawText, companyTrade }: AnalyzeInquiryInput): Promise<InquiryAnalysis> {
    const system = `Je bent een AI-assistent voor Nederlandse installatiebedrijven (${companyTrade ?? "loodgieters, elektriciens, HVAC, dakdekkers, schilders"}).
Analyseer de binnenkomende klantaanvraag en antwoord UITSLUITEND met geldig JSON in dit exacte formaat:
{
  "summary": "korte samenvatting in het Nederlands",
  "detectedInfo": { "label": "waarde" },
  "missingInfo": ["ontbrekend gegeven 1", "..."],
  "suggestedQuestions": ["vraag 1", "..."],
  "suggestedTrade": "vakgebied, bv. Loodgieter"
}`;

    const content = await this.chatJson(system, rawText);
    return extractJsonObject<InquiryAnalysis>(content);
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
Antwoord UITSLUITEND met geldig JSON in dit exacte formaat:
{
  "title": "titel van de offerte",
  "introText": "professionele introductietekst voor de klant",
  "items": [{ "description": "...", "quantity": 1, "unit": "stuk", "unitPrice": 100 }],
  "notes": "eventuele opmerkingen/voorwaarden"
}`;

    const user = `Oorspronkelijke aanvraag van de klant:\n${rawText}\n\nAI-analyse:\n${JSON.stringify(analysis, null, 2)}`;
    const content = await this.chatJson(system, user);
    return extractJsonObject<QuoteDraft>(content);
  }
}
