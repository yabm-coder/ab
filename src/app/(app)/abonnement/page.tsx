import { Check } from "lucide-react";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = { title: "Abonnement" };

const PLANS = [
  {
    id: "STARTER" as const,
    name: "Starter",
    price: 49,
    description: "Voor zelfstandige vakmensen die net starten met AI-offertes.",
    features: [
      "Tot 25 offertes per maand",
      "AI-offerte-assistent",
      "Automatische follow-ups",
      "1 gebruiker",
    ],
  },
  {
    id: "PRO" as const,
    name: "Pro",
    price: 99,
    description: "Voor groeiende installatiebedrijven met meerdere aanvragen per dag.",
    features: [
      "Onbeperkt aantal offertes",
      "AI-offerte-assistent",
      "Automatische follow-ups",
      "Tot 5 gebruikers",
      "Prioriteit e-mailondersteuning",
    ],
    highlighted: true,
  },
  {
    id: "BUSINESS" as const,
    name: "Business",
    price: 199,
    description: "Voor bedrijven met meerdere vestigingen of teams.",
    features: [
      "Alles uit Pro",
      "Onbeperkt aantal gebruikers",
      "Koppelingen (WhatsApp, e-mail, boekhouding)",
      "Dedicated accountmanager",
    ],
  },
];

export default async function BillingPage() {
  const user = await requireCurrentUser();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Abonnement</h1>
        <p className="mt-1 text-sm text-slate-500">
          Uw huidige plan: <span className="font-medium text-slate-700">{user.company.plan}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {PLANS.map((plan) => {
          const isCurrent = plan.id === user.company.plan;
          return (
            <Card
              key={plan.id}
              className={cn(
                "flex flex-col p-6",
                plan.highlighted && "border-brand-300 ring-2 ring-brand-100"
              )}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">{plan.name}</h3>
                {plan.highlighted && <Badge tone="brand">Populair</Badge>}
              </div>
              <p className="mt-1 text-sm text-slate-500">{plan.description}</p>
              <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">
                €{plan.price}
                <span className="text-base font-normal text-slate-500">/maand</span>
              </p>

              <ul className="mt-6 flex-1 space-y-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-slate-600">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-success-600" />
                    {feature}
                  </li>
                ))}
              </ul>

              <Button
                className="mt-6"
                variant={isCurrent ? "secondary" : "primary"}
                disabled={isCurrent}
              >
                {isCurrent ? "Huidig plan" : "Kies dit plan"}
              </Button>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Facturatie</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-slate-500">
            Facturatie via Stripe is nog niet actief in deze versie. Zodra dit is ingericht, kunt u
            hier uw betaalmethode beheren en facturen downloaden.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
