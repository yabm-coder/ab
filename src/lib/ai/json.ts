/** Haalt een JSON-object uit modeltekst, ook als het model er nog wat tekst omheen zet. */
export function extractJsonObject<T>(text: string): T {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]) as T;
    }
    throw new Error("Kon geen geldige JSON uit het AI-antwoord halen.");
  }
}
