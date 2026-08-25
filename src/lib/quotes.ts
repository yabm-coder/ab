import type { QuoteItem } from "@prisma/client";

export function calculateQuoteTotals(items: Pick<QuoteItem, "quantity" | "unitPrice">[], vatRate: number) {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const vatAmount = subtotal * (vatRate / 100);
  const total = subtotal + vatAmount;
  return { subtotal, vatAmount, total };
}

export function generateQuoteNumber(sequence: number): string {
  const year = new Date().getFullYear();
  return `OFF-${year}-${String(sequence).padStart(4, "0")}`;
}

export const QUOTE_STATUS_LABELS: Record<string, string> = {
  CONCEPT: "Concept",
  GOEDGEKEURD: "Goedgekeurd",
  VERZONDEN: "Verzonden",
  GEWONNEN: "Gewonnen",
  VERLOREN: "Verloren",
};

export const QUOTE_STATUS_TONES: Record<string, "slate" | "brand" | "success" | "warning" | "danger"> = {
  CONCEPT: "slate",
  GOEDGEKEURD: "brand",
  VERZONDEN: "warning",
  GEWONNEN: "success",
  VERLOREN: "danger",
};
