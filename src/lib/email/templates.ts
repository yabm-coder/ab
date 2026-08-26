import type { SendQuoteEmailInput } from "./types";

export function buildQuoteEmailSubject(input: Pick<SendQuoteEmailInput, "companyName" | "quoteTitle">) {
  return `Offerte: ${input.quoteTitle} — ${input.companyName}`;
}

export function buildQuoteEmailText(
  input: Pick<SendQuoteEmailInput, "customerName" | "companyName" | "quoteTitle">
) {
  return `Beste ${input.customerName},

Hierbij ontvangt u onze offerte voor ${input.quoteTitle.toLowerCase()}.

In de bijlage vindt u de volledige offerte.

Heeft u vragen of wilt u de offerte bespreken? Neem gerust contact met ons op.

Met vriendelijke groet,
${input.companyName}`;
}

export function buildQuoteEmailHtml(
  input: Pick<SendQuoteEmailInput, "customerName" | "companyName" | "quoteTitle">
) {
  const escape = (value: string) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  return `<!doctype html>
<html lang="nl">
  <body style="font-family: Arial, Helvetica, sans-serif; color: #12151c; line-height: 1.6;">
    <p>Beste ${escape(input.customerName)},</p>
    <p>Hierbij ontvangt u onze offerte voor <strong>${escape(input.quoteTitle)}</strong>.</p>
    <p>In de bijlage vindt u de volledige offerte.</p>
    <p>Heeft u vragen of wilt u de offerte bespreken? Neem gerust contact met ons op.</p>
    <p>Met vriendelijke groet,<br />${escape(input.companyName)}</p>
  </body>
</html>`;
}
