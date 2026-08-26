import "server-only";

import PDFDocument from "pdfkit";
import type { Company, Customer, Quote, QuoteItem } from "@prisma/client";
import { calculateQuoteTotals } from "@/lib/quotes";
import { formatCurrency, formatDate } from "@/lib/utils";

type QuoteForPdf = Quote & { items: QuoteItem[] };

const MARGIN = 50;
const PAGE_WIDTH = 595.28; // A4 in punten
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

/** Genereert een professionele offerte-PDF als Buffer. Puur synchrone data in, geen I/O. */
export function generateQuotePdfBuffer(
  quote: QuoteForPdf,
  company: Company,
  customer: Customer
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margin: MARGIN });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      renderQuotePdf(doc, quote, company, customer);
      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

function renderQuotePdf(
  doc: PDFKit.PDFDocument,
  quote: QuoteForPdf,
  company: Company,
  customer: Customer
) {
  const validUntil = new Date(quote.createdAt);
  validUntil.setDate(validUntil.getDate() + company.quoteValidityDays);

  // --- Header: bedrijfsnaam + bedrijfsgegevens -----------------------------
  doc.fontSize(20).font("Helvetica-Bold").fillColor("#12151c").text(company.name);
  doc.moveDown(0.2);
  doc.fontSize(9).font("Helvetica").fillColor("#475569");
  const companyLines = [
    company.address,
    [company.postalCode, company.city].filter(Boolean).join(" "),
    company.phone,
    company.email,
    company.kvkNumber ? `KvK: ${company.kvkNumber}` : null,
  ].filter((line): line is string => Boolean(line && line.trim()));
  for (const line of companyLines) doc.text(line);

  doc.moveDown(1.2);
  doc.strokeColor("#e2e8f0").lineWidth(1).moveTo(MARGIN, doc.y).lineTo(PAGE_WIDTH - MARGIN, doc.y).stroke();
  doc.moveDown(1);

  // --- Offertetitel + metadata ---------------------------------------------
  doc.fontSize(16).font("Helvetica-Bold").fillColor("#12151c").text(`Offerte ${quote.quoteNumber}`);
  doc.moveDown(0.3);
  doc.fontSize(10).font("Helvetica").fillColor("#334155");
  doc.text(`Titel: ${quote.title}`);
  doc.text(`Datum: ${formatDate(quote.createdAt)}`);
  doc.text(`Geldig tot: ${formatDate(validUntil)} (${company.quoteValidityDays} dagen)`);

  doc.moveDown(0.8);

  // --- Klantgegevens ---------------------------------------------------------
  doc.fontSize(11).font("Helvetica-Bold").fillColor("#12151c").text("Klantgegevens");
  doc.fontSize(10).font("Helvetica").fillColor("#334155");
  doc.text(customer.name);
  const customerLines = [
    customer.address,
    [customer.postalCode, customer.city].filter(Boolean).join(" "),
    customer.email,
    customer.phone,
  ].filter((line): line is string => Boolean(line && line.trim()));
  for (const line of customerLines) doc.text(line);

  doc.moveDown(1);

  // --- Omschrijving werkzaamheden --------------------------------------------
  if (quote.introText) {
    doc.fontSize(11).font("Helvetica-Bold").fillColor("#12151c").text("Omschrijving werkzaamheden");
    doc.fontSize(10).font("Helvetica").fillColor("#334155").text(quote.introText, { width: CONTENT_WIDTH });
    doc.moveDown(1);
  }

  // --- Offerteregels (producten/materialen + arbeidskosten) -----------------
  doc.fontSize(11).font("Helvetica-Bold").fillColor("#12151c").text("Producten, materialen en arbeidskosten");
  doc.moveDown(0.4);

  const colDescription = MARGIN;
  const colQty = MARGIN + 260;
  const colUnit = colQty + 55;
  const colPrice = colUnit + 60;
  const colTotal = colPrice + 75;

  function tableHeader() {
    doc.fontSize(9).font("Helvetica-Bold").fillColor("#64748b");
    doc.text("Omschrijving", colDescription, doc.y, { width: 250 });
    doc.text("Aantal", colQty, doc.y - doc.currentLineHeight(), { width: 50, align: "right" });
    doc.text("Eenheid", colUnit, doc.y - doc.currentLineHeight(), { width: 55 });
    doc.text("Prijs/stuk", colPrice, doc.y - doc.currentLineHeight(), { width: 70, align: "right" });
    doc.text("Totaal", colTotal, doc.y - doc.currentLineHeight(), { width: 70, align: "right" });
    doc.moveDown(0.3);
    doc.strokeColor("#e2e8f0").moveTo(MARGIN, doc.y).lineTo(PAGE_WIDTH - MARGIN, doc.y).stroke();
    doc.moveDown(0.3);
  }

  tableHeader();

  doc.font("Helvetica").fontSize(9.5).fillColor("#1e293b");
  for (const item of quote.items) {
    const lineTotal = item.quantity * item.unitPrice;
    const rowTop = doc.y;
    doc.text(item.description, colDescription, rowTop, { width: 250 });
    const rowBottomAfterDescription = doc.y;
    doc.text(String(item.quantity), colQty, rowTop, { width: 50, align: "right" });
    doc.text(item.unit, colUnit, rowTop, { width: 55 });
    doc.text(formatCurrency(item.unitPrice), colPrice, rowTop, { width: 70, align: "right" });
    doc.text(formatCurrency(lineTotal), colTotal, rowTop, { width: 70, align: "right" });
    doc.y = Math.max(doc.y, rowBottomAfterDescription);
    doc.moveDown(0.5);

    if (doc.y > 730) {
      doc.addPage();
      tableHeader();
    }
  }

  doc.moveDown(0.3);
  doc.strokeColor("#e2e8f0").moveTo(MARGIN, doc.y).lineTo(PAGE_WIDTH - MARGIN, doc.y).stroke();
  doc.moveDown(0.6);

  // --- Totalen ----------------------------------------------------------------
  const totals = calculateQuoteTotals(quote.items, quote.vatRate);
  const totalsLabelX = colPrice;
  const totalsValueX = colTotal;

  function totalRow(label: string, value: string, bold = false) {
    doc.font(bold ? "Helvetica-Bold" : "Helvetica").fontSize(bold ? 11 : 9.5).fillColor("#1e293b");
    const y = doc.y;
    doc.text(label, totalsLabelX, y, { width: 70, align: "right" });
    doc.text(value, totalsValueX, y, { width: 70, align: "right" });
    doc.moveDown(0.4);
  }

  totalRow("Subtotaal", formatCurrency(totals.subtotal));
  totalRow(`Btw (${quote.vatRate}%)`, formatCurrency(totals.vatAmount));
  totalRow("Totaal incl. btw", formatCurrency(totals.total), true);

  // De totalenregels tekenen met een expliciete x-positie (rechts uitgelijnd),
  // waardoor pdfkit's tekstcursor daar blijft staan. Zonder reset zouden de
  // secties hieronder vanaf die smalle kolom beginnen i.p.v. de volle breedte.
  doc.x = MARGIN;
  doc.moveDown(1);

  // --- Opmerkingen ----------------------------------------------------------
  if (quote.notes) {
    doc.fontSize(11).font("Helvetica-Bold").fillColor("#12151c").text("Opmerkingen");
    doc.fontSize(9.5).font("Helvetica").fillColor("#334155").text(quote.notes, { width: CONTENT_WIDTH });
    doc.moveDown(1);
  }

  // --- Algemene voorwaarden (indien aanwezig) ---------------------------------
  if (company.termsText) {
    doc.fontSize(11).font("Helvetica-Bold").fillColor("#12151c").text("Algemene voorwaarden");
    doc.fontSize(8.5).font("Helvetica").fillColor("#64748b").text(company.termsText, { width: CONTENT_WIDTH });
  }
}
