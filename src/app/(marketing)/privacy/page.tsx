import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacybeleid",
  description: "Hoe CollabMatch omgaat met jouw gegevens.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Privacybeleid</h1>
      <p className="mt-3 text-sm text-slate-400">Laatst bijgewerkt: augustus 2026</p>

      <div className="prose-sm mt-10 space-y-8 text-slate-600">
        <section>
          <h2 className="text-lg font-semibold text-slate-900">1. Welke gegevens verzamelen we</h2>
          <p className="mt-2">
            CollabMatch verzamelt alleen de gegevens die nodig zijn om je te helpen passende
            merken te vinden en je samenwerkingen te beheren: je accountgegevens (naam, e-mail),
            je creatorprofiel (creatornaam, social kanalen, niche, doelgroep en indicatieve
            statistieken die je zelf invult) en de pitches, contacten en deals die je zelf
            aanmaakt binnen de app. We verzamelen bewust geen uitgebreide persoonlijke gegevens
            en bouwen geen grootschalige database met contactgegevens van derden.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">2. Wachtwoorden en beveiliging</h2>
          <p className="mt-2">
            Wachtwoorden worden nooit in leesbare vorm opgeslagen. We gebruiken industriestandaard
            hashing (bcrypt) voordat een wachtwoord de database bereikt, en sessies worden veilig
            afgehandeld via ondertekende, versleutelde tokens.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">3. Hoe we gegevens gebruiken</h2>
          <p className="mt-2">
            Je profielgegevens worden gebruikt om merkmatches te tonen en om, op jouw verzoek, een
            persoonlijke pitch te genereren. Gegenereerde pitches worden pas opgeslagen wanneer jij
            daarvoor kiest. We versturen nooit automatisch berichten namens jou — jij bepaalt
            altijd zelf wanneer en naar wie een pitch wordt verstuurd.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">4. AI-functionaliteit</h2>
          <p className="mt-2">
            Voor het genereren van pitches kan CollabMatch gebruikmaken van een externe AI-dienst.
            De gegevens die hiervoor nodig zijn (profiel, merk, samenwerkingstype) worden
            uitsluitend server-side verwerkt; API-sleutels zijn nooit toegankelijk vanuit de
            browser. Zolang er geen AI-dienst is gekoppeld, gebruikt de app een lokale demo-versie
            die geen gegevens naar derden verstuurt.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">5. Wie toegang heeft tot je gegevens</h2>
          <p className="mt-2">
            Je creatorprofiel, pitches, outreach en deals zijn uitsluitend zichtbaar voor jouw
            account. We delen geen gegevens met de merken in onze demo-database — dit zijn
            voorbeeldmerken voor demonstratiedoeleinden en geen echte samenwerkingspartners.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">6. Bewaartermijn en verwijdering</h2>
          <p className="mt-2">
            Je kunt op elk moment contact met ons opnemen om je account en alle bijbehorende
            gegevens te laten verwijderen.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">7. Contact</h2>
          <p className="mt-2">
            Vragen over dit privacybeleid? Neem contact op via de contactgegevens die je bij
            registratie hebt ontvangen.
          </p>
        </section>
      </div>
    </div>
  );
}
