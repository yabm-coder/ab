import type { Metadata } from "next";
import { Users } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { requireCreatorProfile } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { AddBrandForm } from "./add-brand-form";
import { OutreachRow, type OutreachRowData } from "./outreach-row";

export const metadata: Metadata = {
  title: "Mijn Outreach",
};

export default async function CrmPage() {
  const { profile } = await requireCreatorProfile();
  if (!profile) return null;

  const [outreach, allBrands] = await Promise.all([
    prisma.outreach.findMany({
      where: { creatorProfileId: profile.id },
      include: { brand: true, pitch: true, followUps: { where: { completed: false }, orderBy: { dueDate: "asc" } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
  ]);

  const linkedBrandIds = new Set(outreach.map((o) => o.brandId));
  const availableBrands = allBrands.filter((b) => !linkedBrandIds.has(b.id));

  const rows: OutreachRowData[] = outreach.map((o) => ({
    id: o.id,
    status: o.status,
    notes: o.notes,
    lastContactAt: o.lastContactAt ? o.lastContactAt.toISOString() : null,
    dealValue: o.dealValue,
    nextFollowUpAt: o.followUps[0] ? o.followUps[0].dueDate.toISOString() : null,
    brand: { id: o.brand.id, name: o.brand.name, slug: o.brand.slug, category: o.brand.category },
    hasPitch: !!o.pitch,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Mijn Outreach</h1>
          <p className="mt-1 text-sm text-slate-500">
            Houd al je contacten, status en follow-ups op één plek bij.
          </p>
        </div>
        <AddBrandForm availableBrands={availableBrands} />
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nog geen contacten"
          description="Sla merken op vanuit Discovery of genereer een pitch om ze hier te zien verschijnen."
          action={<Button href="/brands">Ontdek merken</Button>}
        />
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <OutreachRow key={row.id} data={row} />
          ))}
        </div>
      )}
    </div>
  );
}
