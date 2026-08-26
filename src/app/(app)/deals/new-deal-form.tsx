"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, AlertCircle, X } from "lucide-react";
import type { Brand } from "@prisma/client";
import type { z } from "zod";
import { dealSchema } from "@/lib/validations";
import { Card, CardContent } from "@/components/ui/card";
import { Label, FieldError } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { DEAL_STATUS_LABELS } from "@/lib/constants";
import { createDeal } from "./actions";

type FormValues = z.infer<typeof dealSchema>;

export function NewDealForm({ brands }: { brands: Brand[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(dealSchema),
    defaultValues: {
      status: "NEGOTIATING",
      dealDate: new Date().toISOString().slice(0, 10),
    },
  });

  async function onSubmit(values: FormValues) {
    setServerError(null);
    setLoading(true);
    const result = await createDeal(values);
    setLoading(false);
    if (result?.error) {
      setServerError(result.error);
      return;
    }
    reset();
    setOpen(false);
    router.refresh();
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" /> Deal toevoegen
      </Button>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Nieuwe deal</h2>
          <button
            onClick={() => setOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
            aria-label="Sluiten"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {serverError && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {serverError}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="brandId">Merk</Label>
              <Select id="brandId" defaultValue="" {...register("brandId")}>
                <option value="" disabled>
                  Kies een merk
                </option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </Select>
              <FieldError>{errors.brandId?.message}</FieldError>
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select id="status" {...register("status")}>
                {Object.entries(DEAL_STATUS_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="value">Dealwaarde (€)</Label>
              <Input
                id="value"
                type="number"
                min={0}
                {...register("value", { valueAsNumber: true })}
              />
              <FieldError>{errors.value?.message}</FieldError>
            </div>
            <div>
              <Label htmlFor="dealDate">Datum</Label>
              <Input id="dealDate" type="date" {...register("dealDate")} />
              <FieldError>{errors.dealDate?.message}</FieldError>
            </div>
          </div>
          <div>
            <Label htmlFor="description">Omschrijving (optioneel)</Label>
            <Textarea id="description" rows={2} {...register("description")} />
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? "Opslaan..." : "Deal opslaan"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
