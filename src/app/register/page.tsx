"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { registerAction, type FormState } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError, Select } from "@/components/ui/input";

const initialState: FormState = {};

const TRADES = [
  "Loodgieter",
  "Elektricien",
  "HVAC / installatietechniek",
  "Warmtepompbedrijf",
  "Schilder",
  "Dakdekker",
  "Anders",
];

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState(registerAction, initialState);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight text-slate-900">Offerto</span>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-semibold text-slate-900">Start uw gratis proefperiode</h1>
          <p className="mt-1 text-sm text-slate-500">
            Geen creditcard nodig. In twee minuten aan de slag.
          </p>

          <form action={formAction} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="companyName">Bedrijfsnaam</Label>
              <Input id="companyName" name="companyName" required placeholder="Installatiebedrijf De Vries" />
              <FieldError>{state.fieldErrors?.companyName}</FieldError>
            </div>

            <div>
              <Label htmlFor="trade">Vakgebied</Label>
              <Select id="trade" name="trade" defaultValue="">
                <option value="" disabled>
                  Kies uw vakgebied
                </option>
                {TRADES.map((trade) => (
                  <option key={trade} value={trade}>
                    {trade}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label htmlFor="name">Uw naam</Label>
              <Input id="name" name="name" required placeholder="Jan de Vries" />
              <FieldError>{state.fieldErrors?.name}</FieldError>
            </div>

            <div>
              <Label htmlFor="email">E-mailadres</Label>
              <Input id="email" name="email" type="email" required placeholder="naam@bedrijf.nl" />
              <FieldError>{state.fieldErrors?.email}</FieldError>
            </div>

            <div>
              <Label htmlFor="password">Wachtwoord</Label>
              <Input id="password" name="password" type="password" required placeholder="Minimaal 8 tekens" />
              <FieldError>{state.fieldErrors?.password}</FieldError>
            </div>

            {state.error && (
              <p className="rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-700">
                {state.error}
              </p>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={pending}>
              {pending ? "Account wordt aangemaakt…" : "Gratis account aanmaken"}
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          Heeft u al een account?{" "}
          <Link href="/login" className="font-medium text-brand-600 hover:text-brand-700">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
