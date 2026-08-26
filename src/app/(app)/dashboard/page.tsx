import type { Metadata } from "next";
import Link from "next/link";
import { Search, Wand2, MessageSquare, Handshake, Euro, Sparkles, ArrowRight } from "lucide-react";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { requireCreatorProfile } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { rankBrandsForProfile, MATCH_THRESHOLD } from "@/lib/matching";
import { formatCurrency, formatDate } from "@/lib/utils";
import { OUTREACH_STATUS_LABELS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const { user, profile } = await requireCreatorProfile();
  if (!profile) return null;

  const [brands, pitchCount, outreach, deals] = await Promise.all([
    prisma.brand.findMany(),
    prisma.pitch.count({ where: { creatorProfileId: profile.id } }),
    prisma.outreach.findMany({
      where: { creatorProfileId: profile.id },
      include: { brand: true, deals: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.deal.findMany({
      where: { creatorProfileId: profile.id },
      include: { brand: true },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  const matches = rankBrandsForProfile(profile, brands).filter((m) => m.score >= MATCH_THRESHOLD);
  const replies = outreach.filter((o) =>
    ["REPLIED", "NEGOTIATING", "WON", "LOST"].includes(o.status)
  ).length;
  const activeDeals = deals.filter((d) => d.status === "NEGOTIATING").length;
  const potentialRevenue =
    deals.filter((d) => d.status !== "LOST").reduce((sum, d) => sum + d.value, 0) +
    outreach
      .filter((o) => o.dealValue && o.deals.length === 0 && !["LOST", "WON"].includes(o.status))
      .reduce((sum, o) => sum + (o.dealValue ?? 0), 0);

  const recentPitches = await prisma.pitch.findMany({
    where: { creatorProfileId: profile.id },
    include: { brand: true },
    orderBy: { createdAt: "desc" },
    take: 4,
  });

  type Activity = { id: string; date: Date; text: string; icon: typeof Wand2 };
  const activity: Activity[] = [
    ...recentPitches.map((p) => ({
      id: `pitch-${p.id}`,
      date: p.createdAt,
      text: `Pitch gegenereerd voor ${p.brand.name}`,
      icon: Wand2,
    })),
    ...outreach.slice(0, 4).map((o) => ({
      id: `outreach-${o.id}`,
      date: o.updatedAt,
      text: `${o.brand.name}: status "${OUTREACH_STATUS_LABELS[o.status]}"`,
      icon: MessageSquare,
    })),
    ...deals.slice(0, 4).map((d) => ({
      id: `deal-${d.id}`,
      date: d.updatedAt,
      text: `Deal met ${d.brand.name} (${formatCurrency(d.value)})`,
      icon: Handshake,
    })),
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 6);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Welkom terug, {profile.creatorName || user.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Hier is een overzicht van je merkmatches, pitches en samenwerkingen.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Gevonden merken" value={matches.length} icon={Search} accent="brand" />
        <StatCard label="Pitches" value={pitchCount} icon={Wand2} accent="brand" />
        <StatCard label="Reacties" value={replies} icon={MessageSquare} accent="amber" />
        <StatCard label="Lopende deals" value={activeDeals} icon={Handshake} accent="emerald" />
        <StatCard
          label="Potentiële omzet"
          value={formatCurrency(potentialRevenue)}
          icon={Euro}
          accent="emerald"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Recente activiteit</CardTitle>
            <Button href="/crm" variant="ghost" size="sm">
              Bekijk alles
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {activity.length === 0 ? (
              <EmptyState
                icon={Sparkles}
                title="Nog geen activiteit"
                description="Ontdek merken en genereer je eerste pitch om hier je voortgang te zien."
                action={
                  <Button href="/brands" size="sm">
                    Ontdek merken
                  </Button>
                }
              />
            ) : (
              <ul className="space-y-1">
                {activity.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-slate-50"
                  >
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                      <item.icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-slate-700">{item.text}</p>
                    </div>
                    <span className="flex-shrink-0 text-xs text-slate-400">
                      {formatDate(item.date)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top matches voor jou</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {matches.slice(0, 4).map(({ brand, reasons }) => (
              <Link
                key={brand.id}
                href={`/brands/${brand.slug}`}
                className="block rounded-xl border border-slate-100 p-3 transition-colors hover:border-brand-200 hover:bg-brand-50/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{brand.name}</p>
                  <Badge variant="outline">{brand.category}</Badge>
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-slate-500">{reasons[0]}</p>
              </Link>
            ))}
            {matches.length === 0 && (
              <p className="text-sm text-slate-500">
                Nog geen matches gevonden. Vul je profiel verder aan voor betere suggesties.
              </p>
            )}
            <Button href="/brands" variant="outline" className="mt-2 w-full">
              Alle merken bekijken
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
