import type { Metadata } from "next";
import { CreditCard } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/current-user";
import { PLAN_LABELS, PLAN_LIMITS } from "@/lib/constants";
import { AccountForm } from "./account-form";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = {
  title: "Instellingen",
};

export default async function SettingsPage() {
  const user = await requireUser();
  const plan = user.subscription?.plan ?? "FREE";
  const limits = PLAN_LIMITS[plan];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Instellingen</h1>
        <p className="mt-1 text-sm text-slate-500">Beheer je account en abonnement.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Accountgegevens</CardTitle>
          <CardDescription>Je naam en e-mailadres gebruikt om in te loggen.</CardDescription>
        </CardHeader>
        <CardContent>
          <AccountForm defaultValues={{ name: user.name, email: user.email }} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Wachtwoord</CardTitle>
          <CardDescription>Wijzig je wachtwoord regelmatig voor extra veiligheid.</CardDescription>
        </CardHeader>
        <CardContent>
          <PasswordForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Abonnement</CardTitle>
          <CardDescription>Je huidige plan en gebruikslimieten.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-slate-900">{PLAN_LABELS[plan]} plan</p>
                <p className="text-xs text-slate-500">
                  {limits.pitchesPerMonth ? `${limits.pitchesPerMonth} AI-pitches / maand` : "Onbeperkte AI-pitches"}
                  {" · "}
                  {limits.brandMatches ? `${limits.brandMatches} brand matches` : "Onbeperkte brand matches"}
                </p>
              </div>
            </div>
            <Badge variant="brand">Actief</Badge>
          </div>
          <Button href="/pricing" variant="outline">
            Plan wijzigen
          </Button>
          <p className="text-xs text-slate-400">
            Facturatie via Stripe is nog niet geactiveerd — deze omgeving is klaar voor Stripe maar
            er wordt geen betaling verwerkt totdat dit expliciet wordt ingeschakeld.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
