# Botola Fantasy

Fantasy football for Morocco's Botola Pro league.
A fantasy platform for Morocco’s Botola Pro. Build a 15-player squad within a 100M DH budget, manage transfers and dynamic player prices, join private leagues, and track gameweek performance in a responsive dashboard.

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
