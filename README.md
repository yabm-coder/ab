# CollabMatch

CollabMatch is een Nederlandse SaaS-MVP voor content creators: ontdek merken die bij je passen,
genereer een persoonlijke pitch met AI, en beheer je contacten en deals op één plek.

De belangrijkste flow: **registreren → creatorprofiel invullen → merken ontdekken → AI-pitch
genereren → zelf versturen → contacten en deals bijhouden in de CRM.**

## Stack

- **Next.js 16** (App Router, TypeScript, Turbopack)
- **Tailwind CSS v4** — eigen design system (kleuren, componenten) in `src/components/ui`
- **Prisma ORM** met **SQLite** voor lokale ontwikkeling (eenvoudig te vervangen door PostgreSQL)
- **Auth.js (NextAuth v5)** met een Credentials-provider, wachtwoorden gehasht met bcrypt
- **Zod** + **React Hook Form** voor validatie
- **Anthropic Claude API** (optioneel) voor de AI Pitch Generator, met een ingebouwde demo-fallback

## Lokaal starten

```bash
npm install
cp .env.example .env          # vul AUTH_SECRET in (zie hieronder)
npx prisma migrate dev        # maakt prisma/dev.db aan en past het schema toe
npm run db:seed               # vult de database met demo-merken
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Maak een account aan via **Registreren** —
de app werkt volledig lokaal, ook zonder AI-sleutel (zie hieronder).

> De dev- en productieserver draaien bewust op poort **5173** in plaats van de Next.js-standaard
> 3000 (zie `dev`/`start` scripts in `package.json`). Gebruik dus altijd `localhost:5173`.

## Environment variables

Zie `.env.example`. Belangrijkste variabelen:

| Variabele | Verplicht | Omschrijving |
| --- | --- | --- |
| `DATABASE_URL` | Ja | `file:./dev.db` voor lokale SQLite. Zet dit om naar een PostgreSQL-connectiestring voor productie. |
| `AUTH_SECRET` | Ja | Sessies/JWT's van Auth.js. Genereer met `openssl rand -base64 32`. |
| `NEXTAUTH_URL` | Ja (lokaal) | `http://localhost:5173` |
| `NEXT_PUBLIC_APP_URL` | Nee | Gebruikt voor metadata/OG-tags. |
| `ANTHROPIC_API_KEY` | Nee | Zonder deze key gebruikt de AI Pitch Generator een deterministische demo-generator (geen externe calls). Met een geldige key genereert `/api/generate-pitch` echte AI-pitches via Claude. |
| `ANTHROPIC_MODEL` | Nee | Standaard `claude-sonnet-5`. |

## Belangrijke architectuurkeuzes

- **API keys zijn nooit in de frontend.** De AI Pitch Generator praat uitsluitend via de
  server-side route `POST /api/generate-pitch` (`src/app/api/generate-pitch/route.ts`) met het
  model. Zonder `ANTHROPIC_API_KEY` valt deze route terug op `src/lib/ai/demo-pitch.ts`, een
  template-generator die volledig lokaal werkt.
- **Data-scoping.** Elke server-side query filtert op de ingelogde gebruiker (`requireUser` /
  `requireCreatorProfile` in `src/lib/current-user.ts`). Een creator ziet alleen zijn eigen
  profiel, pitches, outreach en deals.
- **Geen bulk-outreach.** Er is geen functionaliteit die automatisch berichten verstuurt. De
  creator kopieert de gegenereerde pitch zelf en verstuurt die op het moment dat hij/zij kiest.
- **Demo-merken.** De merken in Brand Discovery zijn fictieve, duidelijk gelabelde demo-data
  (`prisma/seed.ts`) — geen bestaande bedrijven of samenwerkingen.
- **Stripe-ready, geen live betalingen.** Het `Subscription`-model heeft velden voor
  `stripeCustomerId` / `stripeSubscriptionId`, maar er wordt nergens een betaling verwerkt.

## Projectstructuur

```
prisma/schema.prisma       Databaseschema (User, CreatorProfile, Brand, SavedBrand, Pitch,
                            Outreach, FollowUp, Deal, Subscription)
prisma/seed.ts              Demo-merkdata
src/app/(marketing)/        Landingpage, pricing, privacy, terms (publiek, met navbar/footer)
src/app/login, register/    Auth-pagina's
src/app/onboarding/         Creatorprofiel-onboarding
src/app/(app)/              Dashboard-shell + dashboard, profile, brands, pitch, crm, deals,
                            settings (allemaal achter authenticatie + voltooid profiel)
src/app/api/                Server-only routes: auth, register, generate-pitch
src/components/ui/          Design system (Button, Card, Input, Select, Badge, ...)
src/lib/                    Prisma client, auth-config, validaties, matching-logica, AI-module
```

## Scripts

```bash
npm run dev         # dev server
npm run build        # productiebuild
npm run lint          # ESLint
npm run db:migrate  # prisma migrate dev
npm run db:seed      # demo-merken opnieuw seeden
npm run db:studio    # Prisma Studio (database-GUI)
```
