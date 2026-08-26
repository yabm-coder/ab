import type { Metadata } from "next";
import { Handshake, Trophy, Euro, TrendingUp } from "lucide-react";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";
import { requireCreatorProfile } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";
import { NewDealForm } from "./new-deal-form";
import { DealStatusSelect } from "./deal-status-select";

export const metadata: Metadata = {
  title: "Deals",
};

export default async function DealsPage() {
  const { profile } = await requireCreatorProfile();
  if (!profile) return null;

  const [deals, brands] = await Promise.all([
    prisma.deal.findMany({
      where: { creatorProfileId: profile.id },
      include: { brand: true },
      orderBy: { dealDate: "desc" },
    }),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
  ]);

  const activeDeals = deals.filter((d) => d.status !== "LOST");
  const wonDeals = deals.filter((d) => d.status === "WON");
  const totalValue = activeDeals.reduce((sum, d) => sum + d.value, 0);
  const averageValue = activeDeals.length > 0 ? Math.round(totalValue / activeDeals.length) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Deals</h1>
          <p className="mt-1 text-sm text-slate-500">
            Overzicht van je samenwerkingen en hun waarde.
          </p>
        </div>
        <NewDealForm brands={brands} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total deal value" value={formatCurrency(totalValue)} icon={Euro} accent="emerald" />
        <StatCard label="Won deals" value={wonDeals.length} icon={Trophy} accent="brand" />
        <StatCard
          label="Average deal value"
          value={formatCurrency(averageValue)}
          icon={TrendingUp}
          accent="slate"
        />
      </div>

      {deals.length === 0 ? (
        <EmptyState
          icon={Handshake}
          title="Nog geen deals"
          description="Voeg je eerste samenwerking toe zodra je een deal met een merk hebt."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Merk</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Waarde</th>
                  <th className="px-5 py-3 font-medium">Datum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {deals.map((deal) => (
                  <tr key={deal.id}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-900">{deal.brand.name}</p>
                      {deal.description && (
                        <p className="line-clamp-1 text-xs text-slate-500">{deal.description}</p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="w-40">
                        <DealStatusSelect dealId={deal.id} status={deal.status} />
                      </div>
                    </td>
                    <td className="px-5 py-4 font-medium text-slate-900">
                      {formatCurrency(deal.value)}
                    </td>
                    <td className="px-5 py-4 text-slate-500">{formatDate(deal.dealDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
