import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  MessageSquareText,
  Wand2,
  UserCheck,
  Send,
  Clock,
  Check,
  LayoutDashboard,
} from "lucide-react";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const WORKFLOW_STEPS = [
  {
    icon: MessageSquareText,
    title: "Klant stuurt een aanvraag",
    description: "Via WhatsApp, e-mail, telefoon of een formulier — plak of typ het bericht in Offerto.",
  },
  {
    icon: Wand2,
    title: "AI analyseert de aanvraag",
    description: "Herkent belangrijke details en laat direct zien welke informatie nog ontbreekt.",
  },
  {
    icon: UserCheck,
    title: "U controleert de offerte",
    description: "De AI stelt een offerte-concept op. U past aan waar nodig en keurt goed.",
  },
  {
    icon: Send,
    title: "Versturen & opvolgen",
    description: "Na uw goedkeuring verstuurt u de offerte. Follow-ups op dag 2, 5 en 10 gaan vanzelf.",
  },
];

const FEATURES = [
  {
    icon: Wand2,
    title: "AI offerte-assistent",
    description:
      "Van een los WhatsApp-bericht naar een professionele offerte in enkele minuten, niet uren.",
  },
  {
    icon: Clock,
    title: "Automatische follow-ups",
    description:
      "Nooit meer een offerte vergeten op te volgen. Stel uw eigen schema in, bv. dag 2, 5 en 10.",
  },
  {
    icon: LayoutDashboard,
    title: "Overzichtelijk dashboard",
    description:
      "Zie in één oogopslag nieuwe aanvragen, openstaande offertes en gewonnen omzet.",
  },
];

const PLANS = [
  {
    name: "Starter",
    price: 49,
    description: "Voor zelfstandige vakmensen die net starten met AI-offertes.",
    features: ["Tot 25 offertes per maand", "AI-offerte-assistent", "Automatische follow-ups", "1 gebruiker"],
  },
  {
    name: "Pro",
    price: 99,
    description: "Voor groeiende installatiebedrijven met meerdere aanvragen per dag.",
    features: [
      "Onbeperkt aantal offertes",
      "AI-offerte-assistent",
      "Automatische follow-ups",
      "Tot 5 gebruikers",
      "Prioriteit ondersteuning",
    ],
    highlighted: true,
  },
  {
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

function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Sparkles className="h-4.5 w-4.5" />
          </span>
          <span className="text-base font-semibold tracking-tight text-slate-900">Offerto</span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <a href="#hoe-het-werkt" className="hover:text-slate-900">Hoe het werkt</a>
          <a href="#functies" className="hover:text-slate-900">Functies</a>
          <a href="#prijzen" className="hover:text-slate-900">Prijzen</a>
        </nav>
        <div className="flex items-center gap-2">
          <LinkButton href="/login" variant="ghost" size="sm">Inloggen</LinkButton>
          <LinkButton href="/register" size="sm">Gratis proberen</LinkButton>
        </div>
      </div>
    </header>
  );
}

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Nav />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pb-24 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
              <Sparkles className="h-3.5 w-3.5 text-brand-600" />
              AI offerte-assistent voor installatiebedrijven
            </span>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              Van klantaanvraag naar professionele offerte in enkele minuten
            </h1>
            <p className="mt-5 text-lg text-slate-600">
              Offerto helpt loodgieters, elektriciens, HVAC- en warmtepompbedrijven om aanvragen te
              analyseren, offertes op te stellen en klanten automatisch op te volgen — zonder
              tijdrovend administratief werk.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <LinkButton href="/register" size="lg">
                Start gratis proefperiode
                <ArrowRight className="h-4 w-4" />
              </LinkButton>
              <LinkButton href="/login" variant="secondary" size="lg">
                Ik heb al een account
              </LinkButton>
            </div>
            <p className="mt-4 text-sm text-slate-400">Geen creditcard nodig · Direct te testen in demo-modus</p>
          </div>
        </section>

        {/* Probleem/oplossing */}
        <section className="border-y border-slate-100 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                  Herkenbaar? Aanvragen stapelen zich op.
                </h2>
                <p className="mt-3 text-slate-600">
                  Elke dag komen er aanvragen binnen via WhatsApp, e-mail, telefoon en
                  formulieren. Het kost tijd om ze te lezen, ontbrekende informatie op te
                  vragen, offertes te maken en klanten opnieuw te benaderen. Daardoor blijven
                  kansen liggen.
                </p>
              </div>
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                  Offerto automatiseert dit proces
                </h2>
                <p className="mt-3 text-slate-600">
                  Onze AI-assistent analyseert de aanvraag, herkent ontbrekende informatie en
                  stelt een professionele offerte voor u op. U houdt altijd de controle: u
                  controleert, past aan en keurt goed voordat er iets verstuurd wordt.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Hoe het werkt */}
        <section id="hoe-het-werkt" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-900">Hoe het werkt</h2>
            <p className="mt-3 text-slate-600">Van eerste bericht tot betaalde opdracht, in vier stappen.</p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((step, index) => (
              <Card key={step.title} className="p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <step.icon className="h-5 w-5" />
                </div>
                <p className="mt-4 text-xs font-medium text-brand-600">Stap {index + 1}</p>
                <h3 className="mt-1 text-base font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{step.description}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Functies */}
        <section id="functies" className="border-y border-slate-100 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
                Eén workflow, uitstekend uitgevoerd
              </h2>
              <p className="mt-3 text-slate-600">
                Geen overbodige functies — alleen wat u écht nodig heeft om sneller offertes de
                deur uit te krijgen.
              </p>
            </div>
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {FEATURES.map((feature) => (
                <Card key={feature.title} className="p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{feature.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600">{feature.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Prijzen */}
        <section id="prijzen" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
              Eerlijke prijzen, geen verrassingen
            </h2>
            <p className="mt-3 text-slate-600">Maandelijks opzegbaar. Begin met een gratis proefperiode.</p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PLANS.map((plan) => (
              <Card
                key={plan.name}
                className={`flex flex-col p-6 ${plan.highlighted ? "border-brand-300 ring-2 ring-brand-100" : ""}`}
              >
                <h3 className="text-lg font-semibold text-slate-900">{plan.name}</h3>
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
                <LinkButton href="/register" className="mt-6" variant={plan.highlighted ? "primary" : "secondary"}>
                  Start proefperiode
                </LinkButton>
              </Card>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-slate-100 bg-brand-900">
          <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
            <h2 className="text-3xl font-semibold tracking-tight text-white">
              Klaar om minder tijd kwijt te zijn aan offertes?
            </h2>
            <p className="mt-3 text-brand-100">
              Sluit u aan bij installatiebedrijven die met Offerto sneller offertes versturen.
            </p>
            <div className="mt-8 flex justify-center">
              <LinkButton href="/register" size="lg" className="bg-white text-brand-900 hover:bg-brand-50">
                Start gratis proefperiode
                <ArrowRight className="h-4 w-4" />
              </LinkButton>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-100 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-600 text-white">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <span className="font-medium text-slate-700">Offerto</span>
          </div>
          <p>© {new Date().getFullYear()} Offerto. Gemaakt voor Nederlandse installatiebedrijven.</p>
        </div>
      </footer>
    </div>
  );
}
