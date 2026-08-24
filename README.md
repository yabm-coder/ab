StyleMatch — mix every brand, build every look.

Next.js (App Router) + TypeScript + Tailwind CSS + Prisma. Product data currently comes from
a seeded demo catalog; see "Real product data" below for how this swaps to a live feed.

## Getting started

```bash
npm install
npx prisma migrate dev   # creates prisma/dev.db (SQLite)
npm run db:seed          # seeds brands, categories, styles, ~180 demo products, community content
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

An admin account is seeded automatically: `admin@stylematch.app` / `StyleMatch2026!` (see `/admin`).

## Environment variables

Copy `.env` and adjust as needed:

- `DATABASE_URL` — SQLite by default (`file:./dev.db`). Point this at a Postgres connection
  string and change the `datasource` provider in `prisma/schema.prisma` to move to Postgres —
  no application code needs to change.
- `AUTH_SECRET` — required by NextAuth (Auth.js). A dev value is pre-filled; replace for production.
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — optional. Leave blank to keep Google sign-in
  inactive; email/password auth works regardless.
- `AWIN_API_TOKEN` / `AWIN_ADVERTISER_ID` — reserved for the live product feed integration
  (not yet wired up — see below).

## Architecture notes

- All product data flows through `src/lib/products.ts` (`getProducts`, `getProductById`, ...),
  which the rest of the app (Discover, Build, product pages, `/api/products`) consumes as
  `ProductDTO[]`. Swapping demo data for a live retailer feed (e.g. Awin) means writing a
  scheduled sync job that upserts into the `Product` table with `source: "awin"` — no other
  code needs to change.
- Demo product/avatar images are generated as deterministic inline SVGs
  (`src/lib/placeholder.ts`) rather than hotlinked stock photos, so nothing ever 404s.
- `prisma/seed.ts` seeds the full catalog plus a small community (creator profiles, outfits,
  likes, comments, follows) so the app doesn't feel empty on first run.

## Production build

```bash
npm run build
npm run start
```
