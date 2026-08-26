import type { Metadata } from "next";
import { Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Prijzen",
  description: "Bekijk de abonnementen van CollabMatch: Free, Creator en Pro.",
};

const PLANS = [
  {
    name: "Free",
    price: "€0",
    period: "/maand",
    description: "Perfect om te ontdekken hoe CollabMatch werkt.",
    features: [
      "Creatorprofiel",
      "Beperkt aantal brand matches",
      "5 AI pitches per maand",
      "Basis CRM",
    ],
    cta: "Start gratis",
    href: "/register",
    highlight: false,
  },
  {
    name: "Creator",
    price: "€19",
    period: "/maand",
    description: "Voor creators die serieus werk maken van samenwerkingen.",
    features: [
      "Meer brand matches",
      "50 AI pitches per maand",
      "Volledige CRM",
      "Deal tracking",
      "Follow-up herinneringen",
    ],
    cta: "Start gratis",
    href: "/register",
    highlight: true,
  },
  {
    name: "Pro",
    price: "€39",
    period: "/maand",
    description: "Voor fulltime creators en agencies met veel volume.",
    features: [
      "Onbeperkte AI pitches",
      "Geavanceerde analytics",
      "Prioriteit features",
      "Uitgebreide dealtracking",
    ],
    cta: "Start gratis",
    href: "/register",
    highlight: false,
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <Badge variant="brand">
          <Sparkles className="h-3.5 w-3.5" />
          Prijzen
        </Badge>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-900">
          Kies het plan dat bij je past
        </h1>
        <p className="mt-4 text-slate-600">
          Begin gratis en groei mee met meer matches, pitches en CRM-functionaliteit naarmate je
          meer samenwerkingen aangaat.
        </p>
      </div>

      <div className="mt-14 grid gap-8 lg:grid-cols-3">
        {PLANS.map((plan) => (
          <Card
            key={plan.name}
            className={cn(
              "relative flex flex-col p-8",
              plan.highlight && "border-brand-300 ring-2 ring-brand-100"
            )}
          >
            {plan.highlight && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white shadow-soft">
                Meest gekozen
              </span>
            )}
            <h2 className="text-lg font-semibold text-slate-900">{plan.name}</h2>
            <p className="mt-1 text-sm text-slate-500">{plan.description}</p>
            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-semibold tracking-tight text-slate-900">
                {plan.price}
              </span>
              <span className="text-sm text-slate-500">{plan.period}</span>
            </div>
            <ul className="mt-6 flex-1 space-y-3">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5 text-sm text-slate-600">
                  <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-600" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button
              href={plan.href}
              variant={plan.highlight ? "primary" : "outline"}
              className="mt-8 w-full"
            >
              {plan.cta}
            </Button>
          </Card>
        ))}
      </div>

      <p className="mx-auto mt-10 max-w-2xl text-center text-sm text-slate-400">
        Prijzen zijn indicatief voor de MVP-fase. Er wordt nog geen betaling geactiveerd — betaalde
        abonnementen volgen zodra facturatie via Stripe is ingeschakeld.
      </p>
    </div>
  );
}
