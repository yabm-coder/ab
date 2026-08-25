"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { loginAction, type FormState } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

const initialState: FormState = {};

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight text-slate-900">Offerto</span>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-semibold text-slate-900">Welkom terug</h1>
          <p className="mt-1 text-sm text-slate-500">Log in om verder te gaan naar uw dashboard.</p>

          <form action={formAction} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="email">E-mailadres</Label>
              <Input id="email" name="email" type="email" required placeholder="naam@bedrijf.nl" />
            </div>
            <div>
              <Label htmlFor="password">Wachtwoord</Label>
              <Input id="password" name="password" type="password" required placeholder="••••••••" />
            </div>

            {state.error && (
              <p className="rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-700">
                {state.error}
              </p>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={pending}>
              {pending ? "Bezig met inloggen…" : "Inloggen"}
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          Nog geen account?{" "}
          <Link href="/register" className="font-medium text-brand-600 hover:text-brand-700">
            Registreer uw bedrijf
          </Link>
        </p>
      </div>
    </div>
  );
}
