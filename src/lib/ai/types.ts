export type InquiryAnalysis = {
  /** Korte samenvatting van de aanvraag, voor op het dashboard/aanvraag-overzicht. */
  summary: string;
  /** Belangrijke herkende informatie, bv. { "Type apparaat": "CV-ketel", "Merk": "Nefit" } */
  detectedInfo: Record<string, string>;
  /** Ontbrekende informatie die nodig is om een goede offerte te maken. */
  missingInfo: string[];
  /** Voorgestelde vervolgvragen om aan de klant te stellen. */
  suggestedQuestions: string[];
  /** Geschat vakgebied van de aanvraag, bv. "Loodgieter", "Elektricien". */
  suggestedTrade?: string;
};

export type QuoteDraftItem = {
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
};

export type QuoteDraft = {
  title: string;
  introText: string;
  items: QuoteDraftItem[];
  notes?: string;
};

export type AnalyzeInquiryInput = {
  rawText: string;
  companyTrade?: string | null;
};

export type GenerateQuoteInput = {
  rawText: string;
  analysis: InquiryAnalysis;
  companyName: string;
  companyTrade?: string | null;
  vatRate: number;
};

export interface AIProvider {
  readonly id: "mock" | "anthropic" | "openai";
  analyzeInquiry(input: AnalyzeInquiryInput): Promise<InquiryAnalysis>;
  generateQuote(input: GenerateQuoteInput): Promise<QuoteDraft>;
}
