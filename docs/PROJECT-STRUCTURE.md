# Teeru project structure

## Repository boundary

The GitHub repository is the source of truth:

`nagendra353/teeru-salon-collective`

Cloudflare builds the public application from the `main` branch. Local folders are working copies and must be synchronized before release work.

## Main directories

- `src/routes/`: user-facing TanStack Start routes.
- `src/components/`: reusable UI and feature components.
- `src/data/`: demo catalogue data and static display content.
- `src/lib/`: server-side API, authentication, booking, validation, and shared logic.
- `src/test/`: unit and integration tests.
- `src/assets/`: bundled static assets used directly by the application.
- `public/images/`: public image assets.
- `public/images/optimized/`: optimized production image copies.
- `migrations/`: D1 schema changes. Every migration must have a unique, increasing number.
- `docs/`: architecture, deployment, testing, and migration documentation.
- `wrangler.jsonc`: public application Worker configuration.
- `wrangler-api.jsonc`: auth/API Worker configuration.
- `vite.config.ts`: frontend and TanStack route build configuration.
- `package.json` and `bun.lock`: dependency and reproducible install configuration.

## Runtime boundaries

### Public application Worker

Configured by `wrangler.jsonc`.

Responsibilities:

- Serve the built frontend assets.
- Handle same-origin `/api/teeru/*` requests.
- Read the shared D1 binding.
- Keep browser sessions and booking requests on the same origin.

### Auth/API Worker

Configured by `wrangler-api.jsonc`.

Responsibilities:

- Provide API compatibility for external clients.
- Apply CORS rules where needed.
- Use the same D1 database binding.
- Never become the only source of truth for data also used by the public Worker.

### D1

Both Workers use the `TEERU_DB` binding. Schema changes must be applied through migrations, never by editing production tables manually without a recorded migration.

## Feature ownership

- Customer discovery: `src/routes/salons.index.tsx`, `src/routes/salons.$salonId.tsx`.
- Customer booking: `src/routes/book.$salonId.tsx`, `src/lib/booking-api.server.ts`.
- Customer authentication: `src/routes/customer.login.tsx`, `src/routes/customer.signup.tsx`, `src/components/auth/TeeruAuth.tsx`.
- Owner authentication and onboarding: `src/routes/owner/*.tsx`.
- Admin approval: `src/routes/admin/*.tsx`.
- Shared API dispatch: `src/lib/teeru-api.server.ts`.
- Database schema: `migrations/*.sql`.

## Rules for future contributors

1. Start from the latest GitHub `main`.
2. Do not create a second application root or a second copy of a route.
3. Keep public and API Worker responsibilities explicit.
4. Add tests for booking, auth, and approval changes.
5. Run the production build before deployment.
6. Never delete original assets until optimized replacements are deployed and verified.
