# Backend

This folder is the intern-facing guide to the Teeru backend. Runtime backend source remains under `src/`, `migrations/` and the Wrangler configuration files.

## Start here

- API Worker entrypoint: `../src/api-worker-entry.ts`
- Site Worker entrypoint: `../src/worker-entry.ts`
- Server runtime: `../src/server.ts`
- API/domain logic: `../src/lib/*server.ts`
- Booking logic: `../src/lib/booking-api.server.ts`
- Database migrations: `../migrations/`
- API Worker config: `../wrangler-api.jsonc`
- Site Worker config: `../wrangler.jsonc`

## Backend responsibilities

- Authentication and sessions
- Customer profiles and bookings
- Owner onboarding and branch data
- Admin approval and account management
- Salon discovery API
- D1 database access and migrations

## Backend rule

Keep one canonical implementation per API contract. Before adding an endpoint, search both Worker entrypoints and `src/routes/api.*.ts` for an existing implementation.
