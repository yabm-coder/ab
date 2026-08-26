import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { isEmailConfigured } from "@/lib/email";
import { QuoteEditor } from "@/components/quotes/quote-editor";

export const metadata = { title: "Offerte" };

export default async function QuoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireCurrentUser();

  const quote = await prisma.quote.findFirst({
    where: { id, companyId: user.companyId },
    include: {
      customer: true,
      items: { orderBy: { position: "asc" } },
      followUps: { orderBy: { dayOffset: "asc" } },
    },
  });

  if (!quote) notFound();

  const emailConfigured = await isEmailConfigured();

  return (
    <div className="mx-auto max-w-3xl">
      <QuoteEditor
        quoteId={quote.id}
        status={quote.status}
        quoteNumber={quote.quoteNumber}
        customerName={quote.customer.name}
        customerEmail={quote.customer.email}
        vatRate={quote.vatRate}
        generatedByAi={quote.generatedByAi}
        sentAt={quote.sentAt?.toISOString() ?? null}
        approvedAt={quote.approvedAt?.toISOString() ?? null}
        emailConfigured={emailConfigured}
        emailAttempts={quote.emailAttempts}
        emailError={quote.emailError}
        lastEmailAttemptAt={quote.lastEmailAttemptAt?.toISOString() ?? null}
        followUps={quote.followUps.map((f) => ({
          id: f.id,
          dayOffset: f.dayOffset,
          scheduledAt: f.scheduledAt.toISOString(),
          status: f.status,
        }))}
        initial={{
          title: quote.title,
          introText: quote.introText ?? "",
          notes: quote.notes ?? "",
          items: quote.items.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unit: item.unit,
            unitPrice: item.unitPrice,
          })),
        }}
      />
    </div>
  );
}
