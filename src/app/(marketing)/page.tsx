import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  Search,
  Wand2,
  Send,
  Handshake,
  LineChart,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const WORKFLOW = [
  {
    icon: Search,
    title: "Discover",
    description: "Ontdek merken die aansluiten op jouw niche, doelgroep en volgersaantal.",
  },
  {
    icon: Wand2,
    title: "Pitch",
    description: "Laat AI een persoonlijke pitch opstellen op basis van jouw profiel en het merk.",
  },
  {
    icon: Send,
    title: "Connect",
    description: "Controleer je pitch, pas 'm aan en verstuur 'm zelf wanneer jij er klaar voor bent.",
  },
  {
    icon: Handshake,
    title: "Deal",
    description: "Houd reacties, onderhandelingen en deals overzichtelijk bij in je eigen CRM.",
  },
];

const FEATURES = [
  {
    icon: Search,
    title: "Slimme merkmatching",
    description:
      "Filter op categorie, locatie, budget en samenwerkingstype om merken te vinden die echt bij jouw content passen.",
  },
  {
    icon: Sparkles,
    title: "AI pitch generator",
    description:
      "Genereer een persoonlijke pitch op basis van jouw profiel en het merk — jij controleert en verstuurt altijd zelf.",
  },
  {
    icon: LineChart,
    title: "Overzichtelijk dashboard",
    description:
      "Zie in één oogopslag hoeveel matches, pitches, reacties en deals je hebt — en wat je potentiële omzet is.",
  },
  {
    icon: Users,
    title: "Persoonlijke CRM",
    description:
      "Beheer elk contact met notities, status en follow-up datums. Geen automatische spam, altijd jouw keuze.",
  },
  {
    icon: Handshake,
    title: "Dealtracking",
    description:
      "Leg dealwaarde, status en datum vast en houd je totale en gemiddelde dealwaarde bij.",
  },
  {
    icon: ShieldCheck,
    title: "Privacybewust gebouwd",
    description:
      "Geen onnodige data-verzameling, geen bulk-outreach. Jij bepaalt wanneer en naar wie je een bericht stuurt.",
  },
];

export default function LandingPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-grid">
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[600px] bg-gradient-to-b from-brand-50 via-white to-transparent" />
        <div className="mx-auto max-w-5xl px-4 pb-20 pt-20 text-center sm:px-6 sm:pt-28 lg:px-8">
          <div className="animate-fade-in inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700">
            <Sparkles className="h-3.5 w-3.5" />
            Gemaakt voor Nederlandse content creators
          </div>
          <h1 className="animate-fade-up mt-6 text-balance text-4xl font-semibold tracking-tight text-slate-900 sm:text-6xl">
            Vind merken die bij jou passen. Sluit betere deals.
          </h1>
          <p
            className="animate-fade-up mx-auto mt-6 max-w-2xl text-balance text-lg text-slate-600"
            style={{ animationDelay: "0.1s" }}
          >
            CollabMatch helpt Nederlandse creators om geschikte merken te ontdekken,
            persoonlijke pitches te maken en hun samenwerkingen overzichtelijk te beheren.
          </p>
          <div
            className="animate-fade-up mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
            style={{ animationDelay: "0.2s" }}
          >
            <Button href="/register" size="lg" className="w-full sm:w-auto">
              Start gratis
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button href="#hoe-het-werkt" variant="outline" size="lg" className="w-full sm:w-auto">
              Bekijk hoe het werkt
            </Button>
          </div>
          <p className="mt-4 text-sm text-slate-400">
            Geen creditcard nodig · Gratis plan beschikbaar
          </p>
        </div>
      </section>

      <section id="hoe-het-werkt" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="brand">Hoe het werkt</Badge>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Van ontdekken tot deal, in vier stappen
          </h2>
          <p className="mt-4 text-slate-600">
            Jij houdt altijd de regie. CollabMatch doet het voorbereidende werk, jij beslist
            wanneer en naar wie je een bericht stuurt.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW.map((step, index) => (
            <Card key={step.title} className="relative overflow-visible p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-soft">
                <step.icon className="h-5 w-5" />
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-brand-600">
                Stap {index + 1}
              </p>
              <h3 className="mt-1 text-lg font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm text-slate-500">{step.description}</p>
              {index < WORKFLOW.length - 1 && (
                <ArrowRight className="absolute -right-4 top-1/2 hidden h-5 w-5 -translate-y-1/2 text-slate-300 lg:block" />
              )}
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-slate-50/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="brand">Alles wat je nodig hebt</Badge>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Eén platform voor je hele samenwerkingsproces
            </h2>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <Card key={feature.title} className="p-6 transition-shadow hover:shadow-soft-lg">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-2 text-sm text-slate-500">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
        <Card className="overflow-hidden bg-gradient-to-br from-brand-600 to-brand-800 p-10 text-center text-white sm:p-16">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Klaar om betere samenwerkingen te vinden?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-balance text-brand-100">
            Maak in een paar minuten je creatorprofiel aan en ontdek meteen welke merken bij je
            passen.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button href="/register" variant="secondary" size="lg" className="w-full bg-white text-brand-700 hover:bg-brand-50 sm:w-auto">
              Start gratis
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Link href="/pricing" className="text-sm font-medium text-white/90 underline-offset-4 hover:underline">
              Bekijk alle plannen
            </Link>
          </div>
        </Card>
      </section>
    </>
  );
}
