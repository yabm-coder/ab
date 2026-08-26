"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getEmailProvider } from "@/lib/email";
import { generateQuotePdfBuffer } from "@/lib/pdf/generate-quote-pdf";
import type { QuoteDraftItem } from "@/lib/ai/types";

const customerEmailSchema = z.string().trim().email();

export type QuoteEditData = {
  title: string;
  introText: string;
  notes: string;
  items: QuoteDraftItem[];
};

async function assertOwnedQuote(quoteId: string, companyId: string) {
  const quote = await prisma.quote.findFirst({ where: { id: quoteId, companyId } });
  if (!quote) throw new Error("Offerte niet gevonden.");
  return quote;
}

export async function saveQuoteAction(quoteId: string, data: QuoteEditData) {
  const user = await requireCurrentUser();
  await assertOwnedQuote(quoteId, user.companyId);

  await prisma.$transaction([
    prisma.quoteItem.deleteMany({ where: { quoteId } }),
    prisma.quote.update({
      where: { id: quoteId },
      data: {
        title: data.title,
        introText: data.introText,
        notes: data.notes,
        items: {
          create: data.items.map((item, index) => ({
            description: item.description,
            quantity: item.quantity,
            unit: item.unit,
            unitPrice: item.unitPrice,
            position: index,
          })),
        },
      },
    }),
  ]);

  revalidatePath(`/offertes/${quoteId}`);
}

export async function approveQuoteAction(quoteId: string, data: QuoteEditData) {
  const user = await requireCurrentUser();
  await assertOwnedQuote(quoteId, user.companyId);

  await saveQuoteAction(quoteId, data);

  await prisma.quote.update({
    where: { id: quoteId },
    data: { status: "GOEDGEKEURD", approvedAt: new Date() },
  });

  revalidatePath(`/offertes/${quoteId}`);
}

/**
 * Verstuurt een goedgekeurde offerte als PDF-bijlage naar de klant.
 *
 * Beveiliging: de offerte wordt alleen opgehaald binnen het bedrijf van de
 * ingelogde gebruiker (server-side eigendomscontrole) — er wordt pas een
 * e-mail verstuurd nadat dit is geverifieerd. Deze actie wordt uitsluitend
 * aangeroepen doordat de ondernemer zelf op "Versturen" klikt; er is geen
 * enkel pad waarlangs de AI-laag dit zelfstandig kan triggeren.
 *
 * De status verandert alléén naar VERZONDEN bij een daadwerkelijk
 * succesvolle e-mail. Bij elke mislukte poging (ontbrekende configuratie,
 * PDF-fout of verzendfout) blijft de status GOEDGEKEURD en registreren we
 * de fout + het aantal pogingen, zodat de ondernemer een duidelijke
 * foutmelding ziet en het opnieuw kan proberen door nogmaals te klikken.
 */
export async function sendQuoteAction(quoteId: string, customerEmail: string) {
  const user = await requireCurrentUser();

  const quote = await prisma.quote.findFirst({
    where: { id: quoteId, companyId: user.companyId },
    include: { items: { orderBy: { position: "asc" } }, customer: true },
  });
  if (!quote) {
    throw new Error("Offerte niet gevonden.");
  }

  if (quote.status !== "GOEDGEKEURD") {
    throw new Error("De offerte moet eerst goedgekeurd worden voordat deze verstuurd kan worden.");
  }

  const parsedEmail = customerEmailSchema.safeParse(customerEmail);
  if (!parsedEmail.success) {
    throw new Error("Vul een geldig e-mailadres voor de klant in voordat u de offerte verstuurt.");
  }
  const email = parsedEmail.data;

  if (email !== quote.customer.email) {
    await prisma.customer.update({ where: { id: quote.customerId }, data: { email } });
  }

  const provider = await getEmailProvider();
  if (!provider) {
    throw new Error(
      "E-mailverzending is nog niet geconfigureerd op de server (RESEND_API_KEY ontbreekt). " +
        "De offerte is daarom niet verzonden — zie .env.example voor de benodigde variabelen."
    );
  }

  async function registerFailedAttempt(message: string) {
    await prisma.quote.update({
      where: { id: quoteId },
      data: { emailAttempts: { increment: 1 }, emailError: message, lastEmailAttemptAt: new Date() },
    });
    revalidatePath(`/offertes/${quoteId}`);
  }

  let pdfBuffer: Buffer;
  try {
    pdfBuffer = await generateQuotePdfBuffer(quote, user.company, { ...quote.customer, email });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Onbekende fout bij het genereren van de PDF.";
    await registerFailedAttempt(`PDF genereren mislukt: ${message}`);
    throw new Error("Het genereren van de offerte-PDF is mislukt. Probeer het opnieuw.");
  }

  try {
    await provider.sendQuoteEmail({
      to: email,
      replyTo: user.company.email,
      customerName: quote.customer.name,
      companyName: user.company.name,
      quoteNumber: quote.quoteNumber,
      quoteTitle: quote.title,
      pdfBuffer,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Onbekende fout bij het versturen van de e-mail.";
    await registerFailedAttempt(message);
    throw new Error(`Het versturen van de e-mail is mislukt: ${message}. Probeer het opnieuw.`);
  }

  const sentAt = new Date();

  let schedule: number[] = [2, 5, 10];
  try {
    const parsed = JSON.parse(user.company.followUpSchedule);
    if (Array.isArray(parsed)) schedule = parsed;
  } catch {
    // gebruik standaardschema
  }

  await prisma.$transaction([
    prisma.quote.update({
      where: { id: quoteId },
      data: {
        status: "VERZONDEN",
        sentAt,
        emailAttempts: { increment: 1 },
        emailError: null,
        lastEmailAttemptAt: sentAt,
      },
    }),
    prisma.followUp.createMany({
      data: schedule.map((dayOffset) => {
        const scheduledAt = new Date(sentAt);
        scheduledAt.setDate(scheduledAt.getDate() + dayOffset);
        return { quoteId, dayOffset, scheduledAt, status: "GEPLAND" as const };
      }),
    }),
  ]);

  revalidatePath(`/offertes/${quoteId}`);
  revalidatePath("/offertes");
  revalidatePath("/follow-ups");
  revalidatePath("/dashboard");
}

export async function markQuoteOutcomeAction(quoteId: string, outcome: "GEWONNEN" | "VERLOREN") {
  const user = await requireCurrentUser();
  await assertOwnedQuote(quoteId, user.companyId);

  await prisma.$transaction([
    prisma.quote.update({
      where: { id: quoteId },
      data: { status: outcome, respondedAt: new Date() },
    }),
    prisma.followUp.updateMany({
      where: { quoteId, status: "GEPLAND" },
      data: { status: "GEANNULEERD" },
    }),
  ]);

  revalidatePath(`/offertes/${quoteId}`);
  revalidatePath("/offertes");
  revalidatePath("/follow-ups");
  revalidatePath("/dashboard");
}
