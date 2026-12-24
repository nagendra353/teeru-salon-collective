# Teeru Repository Map

This map separates the application by responsibility without moving framework-sensitive files.

## Frontend

| Path | Purpose |
| --- | --- |
| `src/routes/` | Customer, owner and admin pages plus server route handlers. TanStack file-based routing depends on this location. |
| `src/components/` | Reusable UI, navigation, authentication and visual components. |
| `src/hooks/` | Reusable React hooks. |
| `src/data/` | Central demo/catalogue data and content. |
| `src/assets/` | Source images and catalogue assets imported by frontend code. |
| `public/` | Static files served unchanged, including public images and favicon. |
| `src/styles.css` | Global theme, typography and utility styles. |

## Backend

| Path | Purpose |
| --- | --- |
| `src/api-worker-entry.ts` | Authentication/API Worker entrypoint and CORS handling. |
| `src/worker-entry.ts` | Site Worker entrypoint, asset serving and public API routing. |
| `src/server.ts` | TanStack server runtime integration. |
| `src/lib/*.server.ts` | Server-side API, booking, authentication and database logic. |
| `src/routes/api.*.ts` | Framework server handlers for API endpoints. |
| `migrations/` | D1 schema migrations; apply in filename order. |
| `wrangler-api.jsonc` | API Worker and D1 configuration. |
| `wrangler.jsonc` | Site Worker configuration. |

## Shared and tooling

| Path | Purpose |
| --- | --- |
| `src/lib/` | Shared domain utilities; files ending `.server.ts` must stay server-only. |
| `src/test/` | Unit and integration tests. |
| `vitest.config.ts` | Test configuration. |
| `vite.config.ts` | Frontend/build configuration. |
| `tsconfig.json` | TypeScript configuration and path aliases. |
| `docs/` | Product, migration, architecture and release documentation. |
| `.github/` | GitHub workflows and repository automation. |

## Role route map

- Public/customer: `/`, `/salons`, `/salons/$salonId`, `/book/$salonId`, `/profile`, `/ai-preview`, `/prive`.
- Owner: `/owner/login`, `/owner/onboarding`, `/owner/dashboard`, `/owner/pending`.
- Admin: `/admin/login`, `/admin/dashboard`, `/admin/salons`, `/admin/customers`.

## Change rules

1. Keep file-based routes in `src/routes/`; do not move them into arbitrary frontend folders.
2. Keep API/database logic in server entrypoints and `src/lib/*server.ts`.
3. Add new UI to an existing component area before creating a new top-level folder.
4. Add migrations only in `migrations/` and document production application status.
5. Update this map when a new responsibility or deployment target is introduced.
