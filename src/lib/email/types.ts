export type SendQuoteEmailInput = {
  to: string;
  replyTo?: string | null;
  customerName: string;
  companyName: string;
  quoteNumber: string;
  quoteTitle: string;
  pdfBuffer: Buffer;
};

export interface EmailProvider {
  readonly id: "resend";
  sendQuoteEmail(input: SendQuoteEmailInput): Promise<void>;
}
