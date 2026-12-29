# Stack mapping

This repository uses TanStack Start + React + Vite on the frontend and a Cloudflare Worker with D1 (SQLite) on the backend. It does not use NestJS, Express, Prisma, PostgreSQL, React Native, or Zustand.

The location feature maps as follows:

- `users` remains the customer identity table.
- `businesses` + `business_profiles` represent the task's `salons` model.
- SQL files in `migrations/` are the repository's migration convention.
- API handlers live in `src/lib/teeru-api.server.ts`.
- Geospatial calculations are application-side because D1 has no PostGIS extension.

The implementation keeps location optional and stores nullable values, so signup is never blocked.
