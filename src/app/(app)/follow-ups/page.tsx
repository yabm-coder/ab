import Link from "next/link";
import { CalendarClock, MailQuestion } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatDateTime } from "@/lib/utils";
import { MarkFollowUpSentButton } from "@/components/follow-ups/follow-up-actions";

export const metadata = { title: "Follow-ups" };

export default async function FollowUpsPage() {
  const user = await requireCurrentUser();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const [dueToday, upcoming, awaitingResponse] = await Promise.all([
    prisma.followUp.findMany({
      where: {
        status: "GEPLAND",
        scheduledAt: { gte: startOfToday, lte: endOfToday },
        quote: { companyId: user.companyId },
      },
      include: { quote: { include: { customer: true } } },
      orderBy: { scheduledAt: "asc" },
    }),
    prisma.followUp.findMany({
      where: {
        status: "GEPLAND",
        scheduledAt: { gt: endOfToday },
        quote: { companyId: user.companyId },
      },
      include: { quote: { include: { customer: true } } },
      orderBy: { scheduledAt: "asc" },
    }),
    prisma.quote.findMany({
      where: { companyId: user.companyId, status: "VERZONDEN" },
      include: { customer: true },
      orderBy: { sentAt: "asc" },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Follow-ups</h1>
        <p className="mt-1 text-sm text-slate-500">
          Houd bij welke offertes nog geen reactie hebben gekregen en wanneer u moet opvolgen.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-warning-600" />
            Vandaag ({dueToday.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {dueToday.length === 0 ? (
            <p className="px-5 py-6 text-center text-sm text-slate-500">
              Geen follow-ups gepland voor vandaag.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {dueToday.map((f) => (
                <li key={f.id} className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <Link href={`/offertes/${f.quoteId}`} className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{f.quote.customer.name}</p>
                    <p className="truncate text-xs text-slate-500">{f.quote.title} · dag {f.dayOffset}</p>
                  </Link>
                  <MarkFollowUpSentButton followUpId={f.id} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Aankomende follow-ups</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {upcoming.length === 0 ? (
            <p className="px-5 py-6 text-center text-sm text-slate-500">Geen aankomende follow-ups.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcoming.map((f) => (
                <li key={f.id}>
                  <Link href={`/offertes/${f.quoteId}`} className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{f.quote.customer.name}</p>
                      <p className="truncate text-xs text-slate-500">{f.quote.title} · dag {f.dayOffset}</p>
                    </div>
                    <span className="shrink-0 text-xs text-slate-500">{formatDate(f.scheduledAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MailQuestion className="h-4 w-4 text-brand-600" />
            Offertes die wachten op reactie ({awaitingResponse.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {awaitingResponse.length === 0 ? (
            <p className="px-5 py-6 text-center text-sm text-slate-500">
              Alle verzonden offertes hebben een reactie gekregen.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {awaitingResponse.map((quote) => (
                <li key={quote.id}>
                  <Link href={`/offertes/${quote.id}`} className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{quote.customer.name}</p>
                      <p className="truncate text-xs text-slate-500">{quote.title} · {quote.quoteNumber}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone="warning">Wacht op reactie</Badge>
                      {quote.sentAt && (
                        <span className="hidden text-xs text-slate-400 sm:inline">
                          sinds {formatDateTime(quote.sentAt)}
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
