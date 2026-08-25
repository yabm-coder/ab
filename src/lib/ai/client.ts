import "server-only";
import Anthropic from "@anthropic-ai/sdk";

// The AI Style Assistant is provider-agnostic at the app boundary: the
// contract is a single `AI_API_KEY` env var (never exposed to the client —
// this module is `server-only` and every caller lives in an API route).
// Swapping providers means changing this file only.
export const AI_MODEL = "claude-sonnet-5";

export class AIConfigError extends Error {
  constructor(message = "AI styling isn't configured yet.") {
    super(message);
    this.name = "AIConfigError";
  }
}

let cachedClient: Anthropic | null | undefined;

export function getAIClient(): Anthropic {
  if (cachedClient === undefined) {
    const apiKey = process.env.AI_API_KEY;
    cachedClient = apiKey ? new Anthropic({ apiKey }) : null;
  }
  if (!cachedClient) {
    throw new AIConfigError();
  }
  return cachedClient;
}
