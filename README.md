# Botola Fantasy

Fantasy football for Morocco's Botola Pro league.
A fantasy platform for Morocco’s Botola Pro. Build a 15-player squad within a 100M DH budget, manage transfers and dynamic player prices, join private leagues, and track gameweek performance in a responsive dashboard.

## Screenshots

<p align="center">
  <img src="docs/screenshots/login.png" alt="Botola Fantasy login" width="48%" />
  <img src="docs/screenshots/build-squad.png" alt="Botola Fantasy squad builder" width="48%" />
</p>
<p align="center">
  <img src="docs/screenshots/built-squad.png" alt="Saved squad" width="48%" />
  <img src="docs/screenshots/live-squad.png" alt="Live starting XI dashboard" width="48%" />
</p>
<p align="center">
  <img src="docs/screenshots/tranfsers.png" alt="Transfer market" width="48%" />
  <img src="docs/screenshots/leagues.png" alt="Private leagues" width="48%" />
</p>

## Current foundation

- Next.js App Router with TypeScript
- Tailwind CSS and a Botola green/lime visual system
- Supabase packages ready for authentication and PostgreSQL
- Zod ready for server-side input validation
- Home dashboard mockup implemented at `/`
- Initial routes for `/squad`, `/transfers`, `/leagues`, and `/fixtures`
- Shared squad, scoring, and pricing rule modules under `src/lib`
- Supabase schema and seed data for players, gameweeks, managers, and squads

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build for production

```bash
npm run build
npm start
```

## Project structure

```text
src/app/                 Next.js pages and routes
src/components/          Reusable interface components
src/lib/data/             Temporary seeded Botola data
src/lib/rules/            Squad and scoring rules
src/lib/pricing/          Dynamic price rules
supabase/migrations/      Database migrations
supabase/seed.sql         Database seed entry point
```

The current fixture and league values are sample data. The squad builder can now sync with Supabase when configured, while still working locally without credentials.

## Supabase setup

The app works without Supabase by using the local sample data and browser storage. To enable account and database syncing:

1. Create a Supabase project.
2. Copy `.env.local.example` to `.env.local` and add the project URL and publishable key from the Supabase API settings.
3. Run `supabase/migrations/202612120001_initial_schema.sql` in the Supabase SQL Editor.
4. Run `supabase/seed.sql` in the SQL Editor.
5. Open `/login` to create a manager account.

The squad builder calls the `save_squad` database function. It validates the 15-player roster, budget, position counts, and club limit inside Postgres before saving.

## API-Football player sync

API-Football is kept server-side. Add these values to `.env.local` (never use `NEXT_PUBLIC_` for them):

- `API_FOOTBALL_KEY`: your API-Football key
- `SUPABASE_SERVICE_ROLE_KEY`: the Supabase service-role/secret key from Project Settings → API
- `API_SYNC_SECRET`: any long random value used to protect the sync endpoint

The Botola Pro league uses ID `200`. The free API plan currently supports seasons through `2024` and limits player pagination to three pages, so use `API_FOOTBALL_SEASON=2024` and `API_FOOTBALL_MAX_PAGES=3` for testing. A paid plan is required for newer seasons or the full player pool. Run the player sync after adding the values:

```bash
curl -X POST http://localhost:3000/api/sync/players \
  -H "Authorization: Bearer your-api-sync-secret"
```

The endpoint imports the configured Botola player pool into `players` and `clubs`. The squad and transfers pages then read those active database players automatically. Prices remain fantasy defaults until the pricing rules are connected to match statistics.

To enable player photos and club logos, run `supabase/migrations/202612190002_media_urls.sql` in Supabase SQL Editor once, then run the sync endpoint again. The app stores API-Football image URLs (not duplicate files) and falls back to initials if an image is unavailable.
