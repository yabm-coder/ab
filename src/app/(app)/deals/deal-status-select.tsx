"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { DealStatus } from "@prisma/client";
import { Select } from "@/components/ui/select";
import { DEAL_STATUS_LABELS } from "@/lib/constants";
import { updateDealStatus } from "./actions";

export function DealStatusSelect({ dealId, status }: { dealId: string; status: DealStatus }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [saving, setSaving] = useState(false);

  return (
    <Select
      value={value}
      disabled={saving}
      onChange={async (e) => {
        const next = e.target.value as DealStatus;
        setValue(next);
        setSaving(true);
        await updateDealStatus(dealId, next);
        setSaving(false);
        router.refresh();
      }}
      className="h-9 text-xs"
    >
      {Object.entries(DEAL_STATUS_LABELS).map(([key, label]) => (
        <option key={key} value={key}>
          {label}
        </option>
      ))}
    </Select>
  );
}
