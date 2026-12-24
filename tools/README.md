# Tools and Operations

This folder is the intern-facing guide to development, testing and deployment tools. Tool configuration remains at the repository root so package scripts and CI continue to work.

## Start here

- Package scripts: `../package.json`
- TypeScript: `../tsconfig.json`
- Vite/build: `../vite.config.ts`
- Unit tests: `../vitest.config.ts` and `../src/test/`
- Browser tests: `../playwright.config.ts` and `../e2e/` when present
- CI workflows: `../.github/workflows/`
- Release documentation: `../docs/`

## Common commands

```sh
npm run dev
npm run build
npm test
npm run lint
```

## Safe workflow

1. Inspect the existing route, API and database path.
2. Make the smallest scoped change.
3. Run the relevant unit tests and production build.
4. Test the affected customer, owner or admin flow locally.
5. Commit only after review; deploy only with explicit approval.
