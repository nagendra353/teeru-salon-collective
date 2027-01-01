# Teeru Project Structure

This document is the starting point for developers and interns. The active application code remains in its existing locations. Do not move or duplicate route, API, or deployment files without reviewing the build configuration first.

## Approved folders

```text
teeru-dev/
├── src/                         Active application source
│   ├── routes/                  Pages and TanStack Start route handlers
│   │   ├── admin/               Admin pages
│   │   ├── owner/               Owner pages
│   │   ├── api.*.ts             API route adapters
│   │   └── health.ts, ready.ts  Deployment health endpoints
│   ├── components/              Reusable UI components
│   │   ├── auth/                Authentication and role guards
│   │   ├── site/                Shared site layout and navigation
│   │   └── ui/                  Generic UI primitives
│   ├── lib/                     Shared client/server business logic
│   ├── data/                    Static catalogues and application data
│   ├── modules/                 Domain modules
│   ├── hooks/                   Reusable React hooks
│   ├── types/                   Shared TypeScript types
│   └── test/                    Unit tests
├── e2e/                         Playwright browser tests
├── migrations/                  Cloudflare D1 migrations
├── public/                      Static public assets
├── scripts/                     Maintenance and test scripts
├── docs/                        Architecture and developer documentation
├── server/                      Existing server integration files; do not duplicate in src
├── frontend/, backend/          Legacy/integration folders; do not add new app code here
├── vite.config.ts               Local development and proxy configuration
├── wrangler.jsonc               Web Worker deployment configuration
├── wrangler-api.jsonc           API Worker configuration
└── package.json                 Project commands and dependencies
```

## Where to make a change

| Change | Location |
|---|---|
| New page | `src/routes/` |
| Admin page | `src/routes/admin/` |
| Owner page | `src/routes/owner/` |
| API endpoint | `src/routes/api.*.ts` or the existing API handler in `src/lib/` |
| Reusable UI | `src/components/` |
| Authentication or role checks | `src/components/auth/` and `src/lib/` |
| Salon/customer business logic | `src/lib/` |
| Hairstyle or salon static data | `src/data/` |
| Database schema change | `migrations/` |
| Browser test | `e2e/` |
| Unit test | `src/test/` |
| Documentation | `docs/` |

## No-duplicate rules

1. Before creating a file, search for an existing route or component with the same purpose.
2. Keep one implementation per URL. For example, `/admin/login` is implemented only by `src/routes/admin/login.tsx`.
3. Do not create `src/routes/admin.login.tsx` when `src/routes/admin/login.tsx` already exists.
4. Do not create a second API handler in another folder for the same `/api/teeru/*` path.
5. Reuse `clientApiOrigin()` for browser API calls instead of hardcoding another API origin.
6. Do not edit generated route files manually unless the build tool requires it.
7. Do not move existing folders as part of a feature change.

## Required checks before commit

```powershell
npm.cmd run lint
npm.cmd run test
npx.cmd playwright test --workers=1 --reporter=list
npm.cmd run build
git status --short --branch
```

A change is ready only when the working tree contains the intended files, no duplicate route was created, and all four checks pass.

## Safe change workflow

```text
find existing implementation
        ↓
edit the existing file
        ↓
run tests and build
        ↓
review git diff
        ↓
commit one focused change
        ↓
push main and deploy
```
