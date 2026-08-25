"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireCurrentUser } from "@/lib/auth/current-user";
import type { QuoteDraftItem } from "@/lib/ai/types";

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

export async function sendQuoteAction(quoteId: string) {
  const user = await requireCurrentUser();
  const quote = await assertOwnedQuote(quoteId, user.companyId);

  if (quote.status !== "GOEDGEKEURD") {
    throw new Error("De offerte moet eerst goedgekeurd worden voordat deze verstuurd kan worden.");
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
      data: { status: "VERZONDEN", sentAt },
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
