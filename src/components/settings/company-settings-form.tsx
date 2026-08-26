"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError, Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { updateCompanySettingsAction } from "@/lib/company/actions";
import type { FormState } from "@/lib/auth/actions";
import type { Company } from "@prisma/client";

const initialState: FormState = {};

export function CompanySettingsForm({ company }: { company: Company }) {
  const [state, formAction, pending] = useActionState(updateCompanySettingsAction, initialState);

  const schedule = (() => {
    try {
      const parsed = JSON.parse(company.followUpSchedule);
      return Array.isArray(parsed) ? parsed.join(", ") : "2, 5, 10";
    } catch {
      return "2, 5, 10";
    }
  })();

  return (
    <form action={formAction} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Bedrijfsgegevens</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="name">Bedrijfsnaam</Label>
            <Input id="name" name="name" defaultValue={company.name} required />
            <FieldError>{state.fieldErrors?.name}</FieldError>
          </div>
          <div>
            <Label htmlFor="trade">Vakgebied</Label>
            <Input id="trade" name="trade" defaultValue={company.trade ?? ""} />
          </div>
          <div>
            <Label htmlFor="kvkNumber">KvK-nummer</Label>
            <Input id="kvkNumber" name="kvkNumber" defaultValue={company.kvkNumber ?? ""} />
          </div>
          <div>
            <Label htmlFor="phone">Telefoonnummer</Label>
            <Input id="phone" name="phone" defaultValue={company.phone ?? ""} />
          </div>
          <div>
            <Label htmlFor="email">E-mailadres</Label>
            <Input id="email" name="email" type="email" defaultValue={company.email ?? ""} />
            <FieldError>{state.fieldErrors?.email}</FieldError>
          </div>
          <div>
            <Label htmlFor="iban">IBAN</Label>
            <Input id="iban" name="iban" defaultValue={company.iban ?? ""} />
          </div>
          <div>
            <Label htmlFor="address">Adres</Label>
            <Input id="address" name="address" defaultValue={company.address ?? ""} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="postalCode">Postcode</Label>
              <Input id="postalCode" name="postalCode" defaultValue={company.postalCode ?? ""} />
            </div>
            <div>
              <Label htmlFor="city">Plaats</Label>
              <Input id="city" name="city" defaultValue={company.city ?? ""} />
            </div>
          </div>
          <div>
            <Label htmlFor="vatRate">Btw-tarief (%)</Label>
            <Input id="vatRate" name="vatRate" type="number" min={0} max={100} defaultValue={company.vatRate} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Standaard follow-up schema</CardTitle>
        </CardHeader>
        <CardContent>
          <Label htmlFor="followUpSchedule">Dagen na versturen offerte</Label>
          <Input id="followUpSchedule" name="followUpSchedule" defaultValue={schedule} placeholder="2, 5, 10" />
          <FieldError>{state.fieldErrors?.followUpSchedule}</FieldError>
          <p className="mt-1.5 text-xs text-slate-500">
            Kommagescheiden lijst met dagen, bv. &quot;2, 5, 10&quot;. Dit schema wordt gebruikt zodra u
            een offerte verstuurt.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Offerte-PDF</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="quoteValidityDays">Geldigheidsduur offerte (dagen)</Label>
            <Input
              id="quoteValidityDays"
              name="quoteValidityDays"
              type="number"
              min={1}
              max={365}
              defaultValue={company.quoteValidityDays}
            />
            <FieldError>{state.fieldErrors?.quoteValidityDays}</FieldError>
          </div>
          <div>
            <Label htmlFor="termsText">Algemene voorwaarden (optioneel)</Label>
            <Textarea
              id="termsText"
              name="termsText"
              rows={4}
              defaultValue={company.termsText ?? ""}
              placeholder="Wordt onderaan de offerte-PDF afgedrukt, indien ingevuld."
            />
          </div>
        </CardContent>
      </Card>

      {state.error && (
        <p className="rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-700">{state.error}</p>
      )}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Bezig met opslaan…" : "Wijzigingen opslaan"}
        </Button>
        {state.success && !pending && (
          <span className="flex items-center gap-1.5 text-sm text-success-700">
            <CheckCircle2 className="h-4 w-4" />
            Opgeslagen
          </span>
        )}
      </div>
    </form>
  );
}
