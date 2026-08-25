import type {
  AIProvider,
  AnalyzeInquiryInput,
  GenerateQuoteInput,
  InquiryAnalysis,
  QuoteDraft,
  QuoteDraftItem,
} from "./types";

type Scenario = {
  keywords: string[];
  trade: string;
  title: string;
  intro: string;
  items: QuoteDraftItem[];
  requiredInfo: string[];
};

// Kleine kennisbank met veelvoorkomende klussen per vakgebied. Dit simuleert
// wat een echte AI-provider (Anthropic/OpenAI) zou herkennen, zodat de volledige
// interface getest kan worden zonder API-key.
const SCENARIOS: Scenario[] = [
  {
    keywords: ["cv-ketel", "cv ketel", "ketel", "verwarming doet het niet", "geen warm water"],
    trade: "Loodgieter / CV-monteur",
    title: "Vervangen CV-ketel",
    intro:
      "Naar aanleiding van uw aanvraag doen wij u graag een offerte toekomen voor het vervangen van uw CV-ketel door een nieuwe, energiezuinige HR-ketel.",
    items: [
      { description: "Nieuwe HR-ketel (geleverd en geplaatst)", quantity: 1, unit: "stuk", unitPrice: 1850 },
      { description: "Demontage en afvoer oude ketel", quantity: 1, unit: "stuk", unitPrice: 150 },
      { description: "Aansluiten op gas-, water- en rookgasafvoer", quantity: 1, unit: "stuk", unitPrice: 275 },
      { description: "Inregelen en opleveren installatie", quantity: 1, unit: "uur", unitPrice: 75 },
    ],
    requiredInfo: ["Merk en type huidige ketel", "Bouwjaar van de ketel", "Gewenst vermogen (aantal kamers/m²)"],
  },
  {
    keywords: ["lekkage", "lekt", "lek", "water onder"],
    trade: "Loodgieter",
    title: "Verhelpen lekkage",
    intro:
      "Bedankt voor uw aanvraag. Hieronder vindt u onze offerte voor het opsporen en verhelpen van de gemelde lekkage.",
    items: [
      { description: "Voorrijkosten en lekkage-inspectie", quantity: 1, unit: "stuk", unitPrice: 95 },
      { description: "Opsporen en verhelpen lekkage", quantity: 2, unit: "uur", unitPrice: 75 },
      { description: "Materiaal (koppelingen/leidingwerk)", quantity: 1, unit: "stuk", unitPrice: 60 },
    ],
    requiredInfo: ["Exacte locatie van de lekkage", "Sinds wanneer speelt het probleem"],
  },
  {
    keywords: ["stopcontact", "meterkast", "groep valt uit", "kortsluiting", "elektricien", "lamp aansluiten"],
    trade: "Elektricien",
    title: "Elektrawerkzaamheden",
    intro:
      "Naar aanleiding van uw aanvraag ontvangt u hierbij onze offerte voor de gevraagde elektrawerkzaamheden.",
    items: [
      { description: "Voorrijkosten", quantity: 1, unit: "stuk", unitPrice: 65 },
      { description: "Inspectie meterkast/groepen", quantity: 1, unit: "uur", unitPrice: 75 },
      { description: "Uitvoeren elektrawerkzaamheden", quantity: 2, unit: "uur", unitPrice: 75 },
      { description: "Kleinmateriaal", quantity: 1, unit: "stuk", unitPrice: 45 },
    ],
    requiredInfo: ["Bouwjaar van de woning", "Foto van de meterkast (indien mogelijk)"],
  },
  {
    keywords: ["warmtepomp", "hybride ketel", "duurzaam verwarmen"],
    trade: "Warmtepompbedrijf",
    title: "Plaatsen warmtepomp",
    intro:
      "Bedankt voor uw interesse in een warmtepomp. Hieronder treft u een indicatieve offerte aan op basis van uw aanvraag.",
    items: [
      { description: "Lucht/water warmtepomp (geleverd)", quantity: 1, unit: "stuk", unitPrice: 5250 },
      { description: "Installatie en aansluiten binnen-/buitenunit", quantity: 1, unit: "stuk", unitPrice: 950 },
      { description: "Aanpassen leidingwerk en regeling", quantity: 1, unit: "stuk", unitPrice: 425 },
      { description: "Subsidieaanvraag (ISDE) begeleiding", quantity: 1, unit: "stuk", unitPrice: 0 },
    ],
    requiredInfo: ["Oppervlakte woning (m²)", "Bouwjaar woning", "Huidig verwarmingssysteem", "Isolatiegraad woning"],
  },
  {
    keywords: ["schilderen", "schilder", "kozijnen verven", "gevel verven"],
    trade: "Schilder",
    title: "Schilderwerkzaamheden",
    intro:
      "Hartelijk dank voor uw aanvraag. Hierbij ontvangt u onze offerte voor de gewenste schilderwerkzaamheden.",
    items: [
      { description: "Voorbereidend werk (schuren, plamuren)", quantity: 1, unit: "dagdeel", unitPrice: 220 },
      { description: "Schilderwerk kozijnen/gevel (arbeid)", quantity: 2, unit: "dagdeel", unitPrice: 220 },
      { description: "Verf en materiaal", quantity: 1, unit: "stuk", unitPrice: 180 },
    ],
    requiredInfo: ["Aantal m² of aantal kozijnen", "Huidige staat van het houtwerk", "Kleur/type verf naar wens"],
  },
  {
    keywords: ["dak", "dakgoot", "dakpannen", "dakdekker", "dak lekt"],
    trade: "Dakdekker",
    title: "Dakwerkzaamheden",
    intro:
      "Bedankt voor uw aanvraag. Hieronder vindt u onze offerte voor de gevraagde dakwerkzaamheden.",
    items: [
      { description: "Inspectie dak", quantity: 1, unit: "stuk", unitPrice: 95 },
      { description: "Herstellen/vervangen dakbedekking", quantity: 1, unit: "stuk", unitPrice: 750 },
      { description: "Reinigen en controleren dakgoten", quantity: 1, unit: "stuk", unitPrice: 125 },
    ],
    requiredInfo: ["Type dak (plat/schuin)", "Oppervlakte van het dak", "Bouwjaar van de woning"],
  },
];

const DEFAULT_SCENARIO: Scenario = {
  keywords: [],
  trade: "Installatiebedrijf",
  title: "Werkzaamheden op aanvraag",
  intro:
    "Bedankt voor uw aanvraag. Hieronder vindt u een eerste indicatieve offerte, die wij graag na een intake verder specificeren.",
  items: [
    { description: "Voorrijkosten en inspectie", quantity: 1, unit: "stuk", unitPrice: 95 },
    { description: "Werkzaamheden (indicatief)", quantity: 2, unit: "uur", unitPrice: 75 },
    { description: "Materiaal (indicatief)", quantity: 1, unit: "stuk", unitPrice: 100 },
  ],
  requiredInfo: ["Adres van de woning", "Gewenste startdatum", "Aanvullende details over de klus"],
};

function findScenario(rawText: string): Scenario {
  const lower = rawText.toLowerCase();
  for (const scenario of SCENARIOS) {
    if (scenario.keywords.some((kw) => lower.includes(kw))) {
      return scenario;
    }
  }
  return DEFAULT_SCENARIO;
}

const GENERIC_MISSING_CHECKS: { pattern: RegExp; label: string }[] = [
  { pattern: /\b(straat|laan|weg|plein|adres|postcode)\b/i, label: "Volledig adres" },
  { pattern: /\b(telefoon|bel|whatsapp|06[- ]?\d{6,8})\b/i, label: "Telefoonnummer voor contact" },
  { pattern: /\b(zo snel mogelijk|spoed|vandaag|morgen|volgende week|\d{1,2}[-/]\d{1,2})\b/i, label: "Gewenste datum/tijdstip" },
];

function detectMissingInfo(rawText: string, scenario: Scenario): string[] {
  const missing = new Set<string>(scenario.requiredInfo);
  for (const check of GENERIC_MISSING_CHECKS) {
    if (check.pattern.test(rawText)) {
      // Als het al in de tekst staat, hoeft het niet als ontbrekend te gelden.
      continue;
    }
    missing.add(check.label);
  }
  return Array.from(missing);
}

function buildSummary(rawText: string, scenario: Scenario): string {
  const trimmed = rawText.trim().replace(/\s+/g, " ");
  const excerpt = trimmed.length > 140 ? `${trimmed.slice(0, 140)}…` : trimmed;
  return `${scenario.title}. Klant schrijft: "${excerpt}"`;
}

function buildSuggestedQuestions(missingInfo: string[]): string[] {
  return missingInfo.slice(0, 4).map((item) => `Zou u ons willen laten weten: ${item.toLowerCase()}?`);
}

export class MockAIProvider implements AIProvider {
  readonly id = "mock" as const;

  async analyzeInquiry({ rawText }: AnalyzeInquiryInput): Promise<InquiryAnalysis> {
    // Kunstmatige, korte vertraging zodat de UI zich gedraagt zoals bij een echte API-call.
    await delay(600);

    const scenario = findScenario(rawText);
    const missingInfo = detectMissingInfo(rawText, scenario);

    const detectedInfo: Record<string, string> = {
      "Vermoedelijk vakgebied": scenario.trade,
      "Type klus": scenario.title,
    };

    return {
      summary: buildSummary(rawText, scenario),
      detectedInfo,
      missingInfo,
      suggestedQuestions: buildSuggestedQuestions(missingInfo),
      suggestedTrade: scenario.trade,
    };
  }

  async generateQuote({ rawText, companyName, vatRate }: GenerateQuoteInput): Promise<QuoteDraft> {
    await delay(900);

    const scenario = findScenario(rawText);

    return {
      title: scenario.title,
      introText: `${scenario.intro}\n\nMet vriendelijke groet,\n${companyName}`,
      items: scenario.items,
      notes: `Deze offerte is automatisch opgesteld op basis van de aanvraag en dient door u gecontroleerd te worden voordat deze verstuurd wordt. Prijzen zijn exclusief ${vatRate}% btw, tenzij anders vermeld.`,
    };
  }
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
