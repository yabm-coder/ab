import "server-only";

import { Resend } from "resend";
import type { EmailProvider, SendQuoteEmailInput } from "./types";
import { buildQuoteEmailHtml, buildQuoteEmailSubject, buildQuoteEmailText } from "./templates";

export class ResendEmailProvider implements EmailProvider {
  readonly id = "resend" as const;
  private client: Resend;
  private from: string;

  constructor(apiKey: string, from: string) {
    this.client = new Resend(apiKey);
    this.from = from;
  }

  async sendQuoteEmail(input: SendQuoteEmailInput): Promise<void> {
    const { data, error } = await this.client.emails.send({
      from: this.from,
      to: input.to,
      replyTo: input.replyTo || undefined,
      subject: buildQuoteEmailSubject(input),
      text: buildQuoteEmailText(input),
      html: buildQuoteEmailHtml(input),
      attachments: [
        {
          filename: `${input.quoteNumber}.pdf`,
          content: input.pdfBuffer,
        },
      ],
    });

    if (error) {
      throw new Error(error.message || "Onbekende fout bij het versturen van de e-mail via Resend.");
    }
    if (!data) {
      throw new Error("Resend gaf geen bevestiging terug voor de verzonden e-mail.");
    }
  }
}
