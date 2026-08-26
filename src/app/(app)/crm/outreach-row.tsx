"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, ChevronDown, ChevronUp, Save } from "lucide-react";
import type { OutreachStatus } from "@prisma/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { OUTREACH_STATUS_LABELS, OUTREACH_STATUS_ORDER, OUTREACH_STATUS_STYLES } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import { updateOutreach } from "./actions";

export type OutreachRowData = {
  id: string;
  status: OutreachStatus;
  notes: string;
  lastContactAt: string | null;
  dealValue: number | null;
  nextFollowUpAt: string | null;
  brand: { id: string; name: string; slug: string; category: string };
  hasPitch: boolean;
};

export function OutreachRow({ data }: { data: OutreachRowData }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<OutreachStatus>(data.status);
  const [notes, setNotes] = useState(data.notes);
  const [lastContactAt, setLastContactAt] = useState(data.lastContactAt ?? "");
  const [nextFollowUpAt, setNextFollowUpAt] = useState(data.nextFollowUpAt ?? "");
  const [dealValue, setDealValue] = useState(data.dealValue?.toString() ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    await updateOutreach({
      outreachId: data.id,
      status,
      notes,
      lastContactAt: lastContactAt || undefined,
      nextFollowUpAt: nextFollowUpAt || undefined,
      dealValue: dealValue ? Number(dealValue) : undefined,
    });
    setSaving(false);
    setSaved(true);
    router.refresh();
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <Card>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 p-5 text-left"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-900">{data.brand.name}</p>
            <p className="text-xs text-slate-500">{data.brand.category}</p>
          </div>
        </div>
        <div className="flex flex-shrink-0 items-center gap-3">
          {data.dealValue !== null && (
            <span className="hidden text-sm text-slate-500 sm:inline">
              {formatCurrency(data.dealValue)}
            </span>
          )}
          <Badge className={OUTREACH_STATUS_STYLES[status]}>{OUTREACH_STATUS_LABELS[status]}</Badge>
          {open ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
        </div>
      </button>

      {open && (
        <CardContent className="space-y-4 border-t border-slate-100 pt-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor={`status-${data.id}`}>Status</Label>
              <Select
                id={`status-${data.id}`}
                value={status}
                onChange={(e) => setStatus(e.target.value as OutreachStatus)}
              >
                {OUTREACH_STATUS_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {OUTREACH_STATUS_LABELS[s]}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor={`deal-${data.id}`}>Dealwaarde (indicatief)</Label>
              <Input
                id={`deal-${data.id}`}
                type="number"
                min={0}
                placeholder="€"
                value={dealValue}
                onChange={(e) => setDealValue(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor={`last-${data.id}`}>Datum laatste contact</Label>
              <Input
                id={`last-${data.id}`}
                type="date"
                value={lastContactAt.slice(0, 10)}
                onChange={(e) => setLastContactAt(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor={`next-${data.id}`}>Volgende follow-up</Label>
              <Input
                id={`next-${data.id}`}
                type="date"
                value={nextFollowUpAt.slice(0, 10)}
                onChange={(e) => setNextFollowUpAt(e.target.value)}
              />
            </div>
          </div>
          <div>
            <Label htmlFor={`notes-${data.id}`}>Notities</Label>
            <Textarea
              id={`notes-${data.id}`}
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Bijv. gesprek met marketingmanager, wacht op reactie..."
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <Link href={`/brands/${data.brand.slug}`} className="text-sm text-brand-600 hover:underline">
                Bekijk merk
              </Link>
              {!data.hasPitch && (
                <Link href={`/pitch?brandId=${data.brand.id}`} className="text-sm text-brand-600 hover:underline">
                  Genereer pitch
                </Link>
              )}
            </div>
            <Button size="sm" onClick={handleSave} disabled={saving}>
              {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
              {saved ? "Opgeslagen" : saving ? "Opslaan..." : "Wijzigingen opslaan"}
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
