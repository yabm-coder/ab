import Link from "next/link";
import {
  Inbox,
  FileClock,
  MailQuestion,
  Trophy,
  ThumbsDown,
  CalendarClock,
  Euro,
  ArrowRight,
} from "lucide-react";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getDashboardData } from "@/lib/data/dashboard";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { QUOTE_STATUS_LABELS, QUOTE_STATUS_TONES } from "@/lib/quotes";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireCurrentUser();
  const data = await getDashboardData(user.companyId);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Welkom terug, {user.name.split(" ")[0]}. Hier is een overzicht van vandaag.
          </p>
        </div>
        <LinkButton href="/aanvragen/nieuw">
          Nieuwe aanvraag verwerken
          <ArrowRight className="h-4 w-4" />
        </LinkButton>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Nieuwe aanvragen"
          value={String(data.newInquiries)}
          icon={<Inbox className="h-5 w-5" />}
        />
        <StatCard
          label="Openstaande offertes"
          value={String(data.openQuotes)}
          icon={<FileClock className="h-5 w-5" />}
        />
        <StatCard
          label="Wachten op reactie"
          value={String(data.awaitingResponseQuotes)}
          icon={<MailQuestion className="h-5 w-5" />}
          tone="warning"
        />
        <StatCard
          label="Follow-ups vandaag"
          value={String(data.followUpsToday.length)}
          icon={<CalendarClock className="h-5 w-5" />}
          tone="warning"
        />
        <StatCard
          label="Gewonnen opdrachten"
          value={String(data.wonQuotesCount)}
          icon={<Trophy className="h-5 w-5" />}
          tone="success"
        />
        <StatCard
          label="Verloren opdrachten"
          value={String(data.lostQuotes)}
          icon={<ThumbsDown className="h-5 w-5" />}
          tone="danger"
        />
        <StatCard
          label="Omzet uit gewonnen offertes"
          value={formatCurrency(data.revenue)}
          icon={<Euro className="h-5 w-5" />}
          tone="success"
          hint="Excl. btw"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recente offertes</CardTitle>
            <Link href="/offertes" className="text-sm font-medium text-brand-600 hover:text-brand-700">
              Alles bekijken
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {data.recentQuotes.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">
                Nog geen offertes. Verwerk uw eerste klantaanvraag om te beginnen.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {data.recentQuotes.map((quote) => (
                  <li key={quote.id}>
                    <Link
                      href={`/offertes/${quote.id}`}
                      className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">{quote.title}</p>
                        <p className="truncate text-xs text-slate-500">
                          {quote.customer.name} · {quote.quoteNumber}
                        </p>
                      </div>
                      <Badge tone={QUOTE_STATUS_TONES[quote.status]}>
                        {QUOTE_STATUS_LABELS[quote.status]}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Follow-ups voor vandaag</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {data.followUpsToday.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">
                Geen follow-ups gepland voor vandaag.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {data.followUpsToday.map((followUp) => (
                  <li key={followUp.id}>
                    <Link
                      href={`/offertes/${followUp.quoteId}`}
                      className="block px-5 py-3.5 hover:bg-slate-50"
                    >
                      <p className="text-sm font-medium text-slate-900">
                        {followUp.quote.customer.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {followUp.quote.title} · dag {followUp.dayOffset} · {formatDate(followUp.scheduledAt)}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
