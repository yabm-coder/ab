import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Algemene voorwaarden",
  description: "De algemene voorwaarden voor het gebruik van CollabMatch.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">
        Algemene voorwaarden
      </h1>
      <p className="mt-3 text-sm text-slate-400">Laatst bijgewerkt: augustus 2026</p>

      <div className="prose-sm mt-10 space-y-8 text-slate-600">
        <section>
          <h2 className="text-lg font-semibold text-slate-900">1. Over CollabMatch</h2>
          <p className="mt-2">
            CollabMatch is een platform dat Nederlandse content creators helpt om passende merken
            te ontdekken, pitches op te stellen en samenwerkingen te beheren. Deze voorwaarden zijn
            van toepassing op elk gebruik van de dienst.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">2. Demo-gegevens</h2>
          <p className="mt-2">
            De merken die je in de app ziet, zijn in deze fase voorbeeld- of demo-data en
            vertegenwoordigen geen bestaande, echte samenwerkingsaanbiedingen, tenzij expliciet
            anders vermeld. Gebruik deze gegevens niet als bevestiging van een daadwerkelijke
            samenwerking met een merk.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">3. Verantwoordelijkheid voor uitgaande berichten</h2>
          <p className="mt-2">
            CollabMatch genereert op verzoek een conceptpitch met behulp van AI. Jij bent zelf
            verantwoordelijk voor het controleren, aanpassen en versturen van elk bericht. Wij
            versturen nooit automatisch berichten namens jou.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">4. Abonnementen</h2>
          <p className="mt-2">
            CollabMatch biedt een gratis plan en betaalde plannen (Creator en Pro) met uitgebreidere
            functionaliteit. Zolang betaling nog niet is geactiveerd, gelden alle functies als
            onderdeel van een testomgeving en kunnen limieten of functies wijzigen.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">5. Toegestaan gebruik</h2>
          <p className="mt-2">
            Het is niet toegestaan om CollabMatch te gebruiken voor geautomatiseerde bulkverzending
            van berichten, scraping van persoonsgegevens, of ander gebruik dat in strijd is met de
            geldende wet- en regelgeving, waaronder de AVG/GDPR.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">6. Aansprakelijkheid</h2>
          <p className="mt-2">
            CollabMatch spant zich in om een betrouwbare dienst te leveren, maar kan niet garanderen
            dat gegenereerde pitches foutloos zijn of tot een samenwerking leiden. Gebruik van de
            dienst is voor eigen risico.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">7. Wijzigingen</h2>
          <p className="mt-2">
            We kunnen deze voorwaarden van tijd tot tijd aanpassen. Belangrijke wijzigingen
            communiceren we via de app of per e-mail.
          </p>
        </section>
      </div>
    </div>
  );
}
