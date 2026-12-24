# Frontend

This folder is the intern-facing guide to the Teeru frontend. The live frontend source remains under `src/` because TanStack Start and Vite depend on those paths.

## Start here

- Pages and route files: `../src/routes/`
- Shared UI components: `../src/components/`
- Role navigation and headers: `../src/components/site/`
- Auth forms: `../src/components/auth/`
- Demo/catalogue data: `../src/data/`
- Imported images: `../src/assets/`
- Public static assets: `../public/`
- Global theme: `../src/styles.css`

## Main user areas

- Customer: `/`, `/salons`, `/book/$salonId`, `/profile`, `/ai-preview`, `/prive`
- Owner: `/owner/login`, `/owner/onboarding`, `/owner/dashboard`, `/owner/pending`
- Admin: `/admin/login`, `/admin/dashboard`, `/admin/salons`, `/admin/customers`

## Frontend rule

Do not copy route files into this folder. Use this folder as the navigation guide and keep file-based routes in `src/routes/`.
