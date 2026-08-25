import "server-only";

import type { AIProvider } from "./types";
import { MockAIProvider } from "./mock-provider";

export type { AIProvider, InquiryAnalysis, QuoteDraft, QuoteDraftItem } from "./types";

let cachedProvider: AIProvider | null = null;

/**
 * Kiest de AI-provider op basis van environment variables. Standaard (of als
 * er geen API-key aanwezig is) wordt de mock-provider gebruikt, zodat de
 * volledige applicatie zonder externe AI-key getest kan worden.
 *
 * API-keys worden alleen hier, server-side, gelezen (`process.env`) en nooit
 * naar de client gestuurd.
 */
export async function getAIProvider(): Promise<AIProvider> {
  if (cachedProvider) return cachedProvider;

  const requested = (process.env.AI_PROVIDER ?? "mock").toLowerCase();

  if (requested === "anthropic") {
    const key = process.env.ANTHROPIC_API_KEY;
    if (key) {
      // Lazy import zodat de mock-modus nooit de SDK hoeft te laden.
      const { AnthropicAIProvider } = await import("./anthropic-provider");
      cachedProvider = new AnthropicAIProvider(key);
      return cachedProvider;
    }
    console.warn(
      "[ai] AI_PROVIDER=anthropic maar ANTHROPIC_API_KEY ontbreekt — val terug op demo/mock-modus."
    );
  }

  if (requested === "openai") {
    const key = process.env.OPENAI_API_KEY;
    if (key) {
      const { OpenAIProvider } = await import("./openai-provider");
      cachedProvider = new OpenAIProvider(key);
      return cachedProvider;
    }
    console.warn(
      "[ai] AI_PROVIDER=openai maar OPENAI_API_KEY ontbreekt — val terug op demo/mock-modus."
    );
  }

  cachedProvider = new MockAIProvider();
  return cachedProvider;
}

/** Geeft aan of de app in demo-modus draait (geen echte AI-API gekoppeld). */
export async function isDemoMode(): Promise<boolean> {
  const provider = await getAIProvider();
  return provider.id === "mock";
}
