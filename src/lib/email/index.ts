import "server-only";

import type { EmailProvider } from "./types";

export type { EmailProvider, SendQuoteEmailInput } from "./types";

let cachedProvider: EmailProvider | null | undefined;

/**
 * Geeft de geconfigureerde e-mailprovider terug, of `null` als er geen
 * RESEND_API_KEY is ingesteld. Er is bewust GEEN mock-provider die doet
 * alsof een e-mail is verzonden: als dit `null` teruggeeft, mag de
 * aanroepende code de offerte nooit als verzonden markeren.
 */
export async function getEmailProvider(): Promise<EmailProvider | null> {
  if (cachedProvider !== undefined) return cachedProvider;

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    cachedProvider = null;
    return cachedProvider;
  }

  const from = process.env.EMAIL_FROM || "Offerto <onboarding@resend.dev>";
  const { ResendEmailProvider } = await import("./resend-provider");
  cachedProvider = new ResendEmailProvider(apiKey, from);
  return cachedProvider;
}

/** Geeft aan of e-mailverzending is geconfigureerd (voor UI-weergave). */
export async function isEmailConfigured(): Promise<boolean> {
  return (await getEmailProvider()) !== null;
}
