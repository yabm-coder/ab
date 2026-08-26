import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  MessageSquareText,
  Wand2,
  UserCheck,
  Send,
  Clock,
  LayoutDashboard,
  ShieldCheck,
  Users,
} from "lucide-react";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProductPreview } from "@/components/marketing/product-preview";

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

const PLAN_TEASERS = [
  { name: "Starter", price: 49 },
  { name: "Pro", price: 99 },
  { name: "Business", price: 199 },
];

function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Sparkles className="h-4.5 w-4.5" />
          </span>
          <span className="text-base font-semibold tracking-tight text-brand-900">Offerto</span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <a href="#hoe-het-werkt" className="hover:text-brand-900">Hoe het werkt</a>
          <a href="#functies" className="hover:text-brand-900">Functies</a>
          <a href="#prijzen" className="hover:text-brand-900">Prijzen</a>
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
        <section className="relative overflow-hidden bg-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(circle_at_50%_0%,var(--color-brand-100),transparent_65%)] opacity-70"
          />
          <div className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pb-28 sm:pt-24">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
                <Sparkles className="h-3.5 w-3.5 text-brand-600" />
                AI offerte-assistent voor Nederlandse installatiebedrijven
              </span>
              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-brand-900 sm:text-5xl">
                Van klantaanvraag naar professionele offerte in enkele minuten
              </h1>
              <p className="mt-5 text-lg text-slate-600">
                Offerto helpt loodgieters, elektriciens, HVAC- en warmtepompbedrijven om aanvragen te
                analyseren, offertes op te stellen en klanten automatisch op te volgen — zonder
                tijdrovend administratief werk.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <LinkButton href="/register" size="lg">
                  Start gratis — maak je eerste offerte
                  <ArrowRight className="h-4 w-4" />
                </LinkButton>
                <LinkButton href="/login" variant="secondary" size="lg">
                  Ik heb al een account
                </LinkButton>
              </div>
              <p className="mt-4 text-sm text-slate-500">Geen creditcard nodig · Direct te testen in demo-modus</p>
            </div>

            <div className="mt-16">
              <p className="mb-4 text-center text-xs font-medium uppercase tracking-wide text-slate-500">
                Zo werkt Offerto in de praktijk
              </p>
              <ProductPreview />
            </div>
          </div>
        </section>

        {/* Kernboodschap */}
        <section className="bg-slate-50">
          <div className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6">
            <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xl font-semibold tracking-tight text-brand-900 sm:text-2xl">
              <span>Minder administratie.</span>
              <span aria-hidden="true" className="text-brand-300">·</span>
              <span>Meer offertes verstuurd.</span>
              <span aria-hidden="true" className="text-brand-300">·</span>
              <span>Meer opdrachten gewonnen.</span>
            </p>
          </div>
        </section>

        {/* Probleem/oplossing */}
        <section className="bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-brand-900">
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
                <h2 className="text-2xl font-semibold tracking-tight text-brand-900">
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
        <section id="hoe-het-werkt" className="bg-slate-50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight text-brand-900">Hoe het werkt</h2>
              <p className="mt-3 text-slate-600">Van eerste bericht tot betaalde opdracht, in vier stappen.</p>
            </div>
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((step, index) => (
                <Card key={step.title} className="p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <step.icon className="h-5 w-5" />
                  </div>
                  <p className="mt-4 text-xs font-medium text-brand-600">Stap {index + 1}</p>
                  <h3 className="mt-1 text-base font-semibold text-brand-900">{step.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600">{step.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Vertrouwen / controle */}
        <section className="bg-white">
          <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600">
              <ShieldCheck className="h-5.5 w-5.5" />
            </div>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-brand-900">U houdt de controle</h2>
            <p className="mt-3 text-slate-600">
              AI maakt de offerte. Jij bepaalt wanneer deze wordt verstuurd. Offerto stelt een
              offerte voor, maar verstuurt nooit zelfstandig een document naar uw klant — dat doet
              u zelf, met één bewuste klik.
            </p>
          </div>
        </section>

        {/* Functies */}
        <section id="functies" className="bg-slate-50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight text-brand-900">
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
                  <h3 className="mt-4 text-base font-semibold text-brand-900">{feature.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600">{feature.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Social proof (placeholder, geen verzonnen klanten) */}
        <section className="bg-white">
          <div className="mx-auto max-w-2xl px-4 py-14 text-center sm:px-6">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Users className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-brand-900">Binnenkort: ervaringen van onze klanten</h2>
            <p className="mt-2 text-sm text-slate-500">
              We werken op dit moment samen met de eerste installatiebedrijven. Zodra we hun
              ervaringen mogen delen, verschijnen ze hier.
            </p>
          </div>
        </section>

        {/* Prijzen */}
        <section id="prijzen" className="bg-slate-50">
          <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24">
            <Card className="p-8 text-center">
              <p className="text-xs font-medium uppercase tracking-wide text-brand-600">Prijzen</p>
              <p className="mt-3 text-4xl font-semibold tracking-tight text-brand-900">
                Vanaf €49
                <span className="text-lg font-normal text-slate-500">/maand</span>
              </p>
              <p className="mt-2 text-slate-600">Start eenvoudig en schaal mee met je bedrijf.</p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                {PLAN_TEASERS.map((plan) => (
                  <Badge key={plan.name} tone="slate">
                    {plan.name} · €{plan.price}/maand
                  </Badge>
                ))}
              </div>

              <LinkButton href="/register" size="lg" className="mt-8">
                Start gratis — maak je eerste offerte
                <ArrowRight className="h-4 w-4" />
              </LinkButton>
            </Card>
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
              {/* Bewust geen LinkButton-variant hergebruikt: die combineert
                  altijd wit-op-blauw óf blauw-op-wit, nooit de hier benodigde
                  "wit-op-navy" combinatie, en overlappende Tailwind-klassen
                  zouden onvoorspelbaar met elkaar kunnen botsen. */}
              <Link
                href="/register"
                className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-white px-5 text-base font-medium text-brand-900 transition-colors duration-150 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              >
                Start gratis — maak je eerste offerte
                <ArrowRight className="h-4 w-4" />
              </Link>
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
