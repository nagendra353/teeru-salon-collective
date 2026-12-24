# Software Development Continuity

## Stack

- TypeScript and React.
- TanStack Router and TanStack Start.
- Vite production builds.
- Cloudflare Workers and Cloudflare D1.
- Wrangler for local and Cloudflare deployment.
- Vitest for unit tests.
- Framer Motion and Lucide for UI motion and icons.

## Architecture

- Customer, owner and admin routes are separated under `src/routes`.
- Shared visual components live under `src/components`.
- API logic is primarily in `src/lib/teeru-api.server.ts` and related API modules.
- The API Worker entrypoint is `src/api-worker-entry.ts`.
- The site Worker entrypoint is `src/worker-entry.ts`.
- D1 migrations live under `migrations/`.

## Integrations

- Cloudflare D1 database `teeru_accounts`.
- Cloudflare Workers for the site and authentication/API service.
- Google Maps links for salon directions.
- Optional FAL hairstyle generation integration.
- Optional Razorpay billing integration.

## Important implementation history

- Customer signup/profile persistence was repaired through database migrations and API fixes.
- Owner onboarding gained visible validation, including Google Maps share-link formats.
- Owner onboarding PUT requests required a CORS preflight fix.
- Admin salon approval and rejection endpoints were added.
- Owner API calls were routed to the configured production API origin to avoid wrong-worker requests.
- Owner branch loading was changed to derive the active branch from the authenticated account.
- Public salon cards gained map-direction links.
- Customer and owner header variants were kept separate.

## Testing and deployment lessons

- Always verify which checkout and process serves the browser; multiple local ports previously caused stale bundles.
- Rebuild the frontend after route or header changes before testing.
- Verify `/health`, `/ready`, root, role routes and API origin before browser flows.
- Do not claim a browser flow passed without a completed run.
- Deploy the generated site Worker configuration, not an unrelated source configuration.
- Keep owner/admin fixes separate from customer landing/header changes.

## Known limitations

- Full authenticated browser automation has previously been blocked by Windows process-spawn/runtime issues.
- The public salon API has duplicate implementations and currently has a branch/service data mismatch.
- Security headers such as CSP, frame protection, Referrer-Policy and X-Content-Type-Options still need a production hardening pass.
