# Backend Guide

The backend consists of Cloudflare Workers backed by D1.

## Where to work

- Worker entrypoints: `src/api-worker-entry.ts` and `src/worker-entry.ts`.
- Domain/API logic: `src/lib/teeru-api.server.ts` and focused server modules.
- Booking logic: `src/lib/booking-api.server.ts`.
- Schema changes: `migrations/`.
- Worker configuration: `wrangler-api.jsonc` and `wrangler.jsonc`.

## Backend rules

- Keep authentication and authorization on the server.
- Validate role and ownership for every protected mutation.
- Return safe production errors; do not expose database internals.
- Keep one canonical implementation per API contract.
- Update and verify D1 migrations before relying on new columns.
- Test CORS preflight for cross-origin authenticated mutations.
- Verify the actual Worker deployment after a production change.

## Current priority

Consolidate the public salon listing API. The site Worker currently has a separate query that can omit branch, hours and service data returned by the API Worker.
