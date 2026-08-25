# Offerto — AI offerte-assistent voor installatiebedrijven

Offerto helpt Nederlandse installatiebedrijven (loodgieters, elektriciens,
HVAC-/warmtepompbedrijven, schilders, dakdekkers) om binnen enkele minuten
van een klantaanvraag naar een professionele offerte te gaan.

**Kernworkflow:** klantaanvraag plakken/typen → AI analyseert de aanvraag en
signaleert ontbrekende informatie → AI stelt een offerte-concept op → de
ondernemer controleert, past aan en keurt goed → offerte versturen →
automatische follow-ups (bv. dag 2, 5, 10) → overzicht van offertes die nog
op reactie wachten.

De AI voert nooit zelfstandig belangrijke acties uit (zoals versturen) — de
ondernemer houdt altijd de controle.

## Techniek

- **Next.js 16** (App Router, TypeScript, Server Actions) + **Tailwind CSS 4**
- **Prisma** + SQLite (lokale ontwikkeling; eenvoudig om te zetten naar Postgres)
- Eigen lichtgewicht sessie-auth (bcrypt + httpOnly JWT-cookie via `jose`) — geen externe auth-provider nodig
- Modulaire AI-laag (`src/lib/ai`) met een **mock/demo-provider** (geen API-key nodig) en providers voor **Anthropic Claude** en **OpenAI**, te kiezen via environment variables. API-keys staan uitsluitend server-side.

## Aan de slag

```bash
npm install
cp .env.example .env   # pas AUTH_SECRET aan voor productie
npx prisma migrate dev
npm run db:seed        # optioneel: demo-account + voorbeelddata
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Na het seeden kunt u inloggen met:

- **E-mail:** `demo@offerto.nl`
- **Wachtwoord:** `demo1234`

Of registreer een nieuw bedrijf via `/register`.

### AI-provider configureren

Standaard draait de app in **demo-modus** met een regelgebaseerde mock-AI,
zodat de volledige interface getest kan worden zonder API-key. Om een echte
AI-provider te gebruiken, zet in `.env`:

```bash
AI_PROVIDER="anthropic"        # of "openai"
ANTHROPIC_API_KEY="sk-ant-..." # alleen nodig bij AI_PROVIDER=anthropic
OPENAI_API_KEY="sk-..."        # alleen nodig bij AI_PROVIDER=openai
```

Ontbreekt de bijbehorende API-key, dan valt de app automatisch (met een
duidelijke waarschuwing in de serverlogs) terug op de mock-provider.

## Projectstructuur (belangrijkste mappen)

```
src/app/                 Pagina's (App Router)
  (app)/                 Beveiligde app-pagina's (dashboard, offertes, ...)
  login/, register/      Publieke auth-pagina's
  page.tsx               Landing page
src/components/          Herbruikbare UI- en featurecomponenten
src/lib/ai/              Modulaire AI-laag (mock, Anthropic, OpenAI)
src/lib/auth/            Sessiebeheer en auth server actions
src/lib/{quotes,inquiries,follow-ups,company}/  Server actions per domein
prisma/schema.prisma     Datamodel
```

## Scripts

- `npm run dev` — development server
- `npm run build` / `npm run start` — productie build/start
- `npm run lint` — ESLint
- `npm run db:migrate` — Prisma migratie aanmaken/toepassen
- `npm run db:seed` — demo-data seeden
- `npm run db:studio` — Prisma Studio (database-inspectie)

## Bewust nog niet in de MVP

De architectuur is voorbereid op (maar bevat nog niet): WhatsApp- en
e-mailintegratie, PDF-offertes, digitale handtekening, agenda/planning,
facturatie, boekhoudkoppelingen, CRM, meerdere medewerkers per bedrijf, en
Stripe-facturatie (de abonnementpagina toont de plannen, maar betaling is
nog niet actief).
