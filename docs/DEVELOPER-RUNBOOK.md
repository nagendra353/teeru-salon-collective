# Teeru developer runbook

## Standard change flow

1. Pull or open the latest GitHub `main`.
2. Identify the owning route, component, API handler, and migration.
3. Make the smallest scoped change.
4. Add or update tests.
5. Run lint, tests, and the production build.
6. Review generated routes and asset paths.
7. Commit with a clear message.
8. Let the Cloudflare build run from that exact commit.
9. Verify the live customer and owner flows.

## Required verification paths

- `/`
- `/salons`
- `/customer/login`
- `/customer/signup`
- `/owner/login`
- `/owner/onboarding`
- `/owner/pending`
- `/salons/:salonId`
- `/book/:salonId`

## End-to-end smoke test

### Customer

- Create an account.
- Confirm the session is established.
- Confirm signup goes directly to salon discovery.
- Open an approved salon.
- Confirm hours, services, prices, and staff render.
- Select a date and slot.
- Submit a booking.
- Confirm duplicate slots are rejected.

### Owner

- Sign in.
- Complete onboarding.
- Save hours, services, prices, and staff.
- Confirm the approved listing is visible to customers.
- Confirm owner booking actions show the service and price snapshot.

### Admin

- Approve a pending salon.
- Confirm approval persists after reload.
- Confirm the same salon appears in the public directory.

## Deployment boundaries

- Public app build: `bun run build`.
- Public Worker deploy: `npx wrangler deploy` using `wrangler.jsonc`.
- API Worker deploy: `npx wrangler deploy -c wrangler-api.jsonc`.
- Apply D1 migrations before code that depends on new columns or tables.
- Verify both Worker deployments separately.

## Incident checklist

When a live page fails:

1. Check browser Network for the exact URL and status.
2. Check whether the failing request is public Worker or API Worker.
3. Check the Cloudflare build commit and outcome.
4. Check D1 binding availability.
5. Check response content type; an HTML 404 parsed as JSON is a routing/deployment problem.
6. Reproduce with a fresh session and a hard reload.
7. Fix the source, rebuild, and repeat the smoke test.

## Authentication rules

- Signup must create a session and navigate directly to the correct destination.
- Submit controls must prevent duplicate requests.
- Customer and owner sessions must use the same-origin public API routes.
- Do not expose password hashes or session tokens in logs.
