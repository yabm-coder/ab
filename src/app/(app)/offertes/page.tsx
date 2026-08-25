import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { calculateQuoteTotals, QUOTE_STATUS_LABELS, QUOTE_STATUS_TONES } from "@/lib/quotes";
import { FilePlus2, FileText } from "lucide-react";
import type { QuoteStatus } from "@prisma/client";

export const metadata = { title: "Offertes" };

const FILTERS: { label: string; value: QuoteStatus | "ALLE" }[] = [
  { label: "Alle", value: "ALLE" },
  { label: "Concept", value: "CONCEPT" },
  { label: "Goedgekeurd", value: "GOEDGEKEURD" },
  { label: "Verzonden", value: "VERZONDEN" },
  { label: "Gewonnen", value: "GEWONNEN" },
  { label: "Verloren", value: "VERLOREN" },
];

export default async function QuotesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const user = await requireCurrentUser();

  const activeFilter = FILTERS.some((f) => f.value === status) ? (status as QuoteStatus | "ALLE") : "ALLE";

  const quotes = await prisma.quote.findMany({
    where: {
      companyId: user.companyId,
      ...(activeFilter !== "ALLE" ? { status: activeFilter } : {}),
    },
    include: { customer: true, items: true },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Offertes</h1>
          <p className="mt-1 text-sm text-slate-500">Alle offertes van uw bedrijf op één plek.</p>
        </div>
        <LinkButton href="/aanvragen/nieuw">
          <FilePlus2 className="h-4 w-4" />
          Nieuwe aanvraag
        </LinkButton>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => (
          <Link
            key={filter.value}
            href={filter.value === "ALLE" ? "/offertes" : `/offertes?status=${filter.value}`}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              activeFilter === filter.value
                ? "bg-brand-600 text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {filter.label}
          </Link>
        ))}
      </div>

      <Card>
        {quotes.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
            <FileText className="h-8 w-8 text-slate-300" />
            <p className="text-sm text-slate-500">Geen offertes gevonden voor dit filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3 font-medium">Offertenummer</th>
                  <th className="px-5 py-3 font-medium">Klant</th>
                  <th className="px-5 py-3 font-medium">Titel</th>
                  <th className="px-5 py-3 font-medium">Bedrag</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Laatst gewijzigd</th>
                </tr>
              </thead>
              <tbody>
                {quotes.map((quote) => {
                  const { total } = calculateQuoteTotals(quote.items, quote.vatRate);
                  return (
                    <tr key={quote.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <Link href={`/offertes/${quote.id}`} className="font-medium text-brand-600 hover:text-brand-700">
                          {quote.quoteNumber}
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">{quote.customer.name}</td>
                      <td className="px-5 py-3.5 text-slate-700">{quote.title}</td>
                      <td className="px-5 py-3.5 text-slate-700">{formatCurrency(total)}</td>
                      <td className="px-5 py-3.5">
                        <Badge tone={QUOTE_STATUS_TONES[quote.status]}>{QUOTE_STATUS_LABELS[quote.status]}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">{formatDate(quote.updatedAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
