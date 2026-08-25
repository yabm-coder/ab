"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getAIProvider } from "@/lib/ai";
import type { InquiryAnalysis } from "@/lib/ai";
import { generateQuoteNumber } from "@/lib/quotes";

const inquirySchema = z.object({
  customerName: z.string().min(2, "Naam van de klant is verplicht."),
  customerEmail: z.string().email("Vul een geldig e-mailadres in.").optional().or(z.literal("")),
  customerPhone: z.string().optional(),
  channel: z.enum(["HANDMATIG", "EMAIL", "WHATSAPP", "TELEFOON", "FORMULIER"]),
  rawText: z.string().min(10, "Beschrijf de aanvraag iets uitgebreider (minimaal 10 tekens)."),
});

export type AnalyzeInquiryState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  result?: {
    inquiryId: string;
    analysis: InquiryAnalysis;
  };
};

export async function analyzeInquiryAction(
  _prevState: AnalyzeInquiryState,
  formData: FormData
): Promise<AnalyzeInquiryState> {
  const user = await requireCurrentUser();

  const parsed = inquirySchema.safeParse({
    customerName: formData.get("customerName"),
    customerEmail: formData.get("customerEmail") || "",
    customerPhone: formData.get("customerPhone") || undefined,
    channel: formData.get("channel") || "HANDMATIG",
    rawText: formData.get("rawText"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { fieldErrors };
  }

  const { customerName, customerEmail, customerPhone, channel, rawText } = parsed.data;

  let customer = customerEmail
    ? await prisma.customer.findFirst({
        where: { companyId: user.companyId, email: customerEmail },
      })
    : null;

  if (!customer) {
    customer = await prisma.customer.create({
      data: {
        companyId: user.companyId,
        name: customerName,
        email: customerEmail || null,
        phone: customerPhone || null,
      },
    });
  }

  let analysis: InquiryAnalysis;
  try {
    const provider = await getAIProvider();
    analysis = await provider.analyzeInquiry({
      rawText,
      companyTrade: user.company.trade,
    });
  } catch (err) {
    console.error("[ai] analyzeInquiry mislukt", err);
    return { error: "De AI-analyse is mislukt. Probeer het opnieuw." };
  }

  const inquiry = await prisma.inquiry.create({
    data: {
      companyId: user.companyId,
      customerId: customer.id,
      channel,
      rawText,
      status: "GEANALYSEERD",
      aiAnalysis: JSON.stringify(analysis),
    },
  });

  return { result: { inquiryId: inquiry.id, analysis } };
}

export async function generateQuoteFromInquiryAction(inquiryId: string) {
  const user = await requireCurrentUser();

  const inquiry = await prisma.inquiry.findFirst({
    where: { id: inquiryId, companyId: user.companyId },
    include: { customer: true },
  });

  if (!inquiry || !inquiry.customer) {
    throw new Error("Aanvraag niet gevonden.");
  }

  const analysis: InquiryAnalysis = inquiry.aiAnalysis
    ? JSON.parse(inquiry.aiAnalysis)
    : { summary: "", detectedInfo: {}, missingInfo: [], suggestedQuestions: [] };

  const provider = await getAIProvider();
  const draft = await provider.generateQuote({
    rawText: inquiry.rawText,
    analysis,
    companyName: user.company.name,
    companyTrade: user.company.trade,
    vatRate: user.company.vatRate,
  });

  // quoteNumber is globally uniek in de database, dus de teller moet ook
  // globaal zijn (niet per bedrijf) — met een kleine retry voor het
  // onwaarschijnlijke geval van een gelijktijdige aanmaak.
  let quote;
  const totalQuoteCount = await prisma.quote.count();
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      quote = await prisma.quote.create({
        data: {
          companyId: user.companyId,
          customerId: inquiry.customerId!,
          inquiryId: inquiry.id,
          quoteNumber: generateQuoteNumber(totalQuoteCount + 1 + attempt),
          title: draft.title,
          introText: draft.introText,
          notes: draft.notes,
          vatRate: user.company.vatRate,
          generatedByAi: true,
          status: "CONCEPT",
          items: {
            create: draft.items.map((item, index) => ({
              description: item.description,
              quantity: item.quantity,
              unit: item.unit,
              unitPrice: item.unitPrice,
              position: index,
            })),
          },
        },
      });
      break;
    } catch (err) {
      const isUniqueConflict =
        err instanceof Error && "code" in err && (err as { code?: string }).code === "P2002";
      if (!isUniqueConflict || attempt === 4) throw err;
    }
  }

  await prisma.inquiry.update({
    where: { id: inquiry.id },
    data: { status: "OFFERTE_GEMAAKT" },
  });

  redirect(`/offertes/${quote!.id}`);
}
