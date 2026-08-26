"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import type { Brand } from "@prisma/client";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { addBrandToCrm } from "./actions";

export function AddBrandForm({ availableBrands }: { availableBrands: Brand[] }) {
  const router = useRouter();
  const [brandId, setBrandId] = useState(availableBrands[0]?.id ?? "");
  const [loading, setLoading] = useState(false);

  if (availableBrands.length === 0) return null;

  async function handleAdd() {
    if (!brandId) return;
    setLoading(true);
    await addBrandToCrm(brandId);
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Select value={brandId} onChange={(e) => setBrandId(e.target.value)} className="sm:w-64">
        {availableBrands.map((brand) => (
          <option key={brand.id} value={brand.id}>
            {brand.name}
          </option>
        ))}
      </Select>
      <Button onClick={handleAdd} disabled={loading} variant="outline">
        <Plus className="h-4 w-4" /> Merk toevoegen aan CRM
      </Button>
    </div>
  );
}
