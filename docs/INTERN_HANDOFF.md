# Teeru intern handoff

## What this repository contains

Teeru is a TanStack Start + React salon discovery and booking app with a Cloudflare Workers API and D1 database.

## Start here

| Need | Path / command |
| --- | --- |
| Customer and owner UI | `src/routes/` |
| Shared UI components | `src/components/` |
| Client helpers and API logic | `src/lib/` |
| Demo/catalog data | `src/data/` |
| Cloudflare Worker routes | `server/routes/` |
| D1 migrations | `migrations/` |
| Browser tests | `e2e/` |
| Architecture notes | `docs/architecture/` |
| Frontend local server | `bun run dev` |
| API local server | `bun run dev:api` |
| Frontend production build | `bun run build` |
| Unit tests | `bun run test` |

## Local development

Run these in two terminals from the repository root:

```powershell
bun install
bun run dev:api
bun run dev
```

The frontend normally uses port `8080` and the API uses `8788`. If a port is occupied, Vite may choose the next available port. Open the URL printed by Vite.

For a local D1 database:

```powershell
bun x wrangler d1 migrations apply teeru_accounts --local -c wrangler-api.jsonc
```

Do not use `--remote` for ordinary development.

## Deployment

The API worker is configured in `wrangler-api.jsonc`:

```powershell
bun x wrangler deploy -c wrangler-api.jsonc
```

The frontend deployment configuration is in `wrangler.jsonc`. Never deploy database migrations to production without reviewing the SQL and taking a backup/export first.

## Important ownership rules

- `src/routes/` owns page and route-level UI.
- `src/lib/` owns reusable business logic and API clients.
- `server/routes/` owns server-only request handling.
- `migrations/` is append-only. Do not edit an already-applied migration; create a new migration.
- Keep API origin resolution in `src/lib/client-api.ts`; do not hard-code localhost or the production API URL inside individual routes.
- Do not create real customer bookings during testing unless the test account and cleanup plan are explicit.

## Current verification

- Frontend build passed.
- Local D1 migrations passed.
- Production owner dashboard loaded bookings after the branch-status fix.
- Production API deployment is live.
- Full customer booking E2E still requires an isolated customer test account and cleanup-safe test data.

