# Teeru local development

Teeru uses two local processes: the frontend and the authentication/API Worker.

## First-time setup

```powershell
bun install
```

## Start the API Worker

Open PowerShell window 1:

```powershell
bun run dev:api
```

Keep this window running. The API Worker must listen on port `8788`.

## Start the frontend

Open PowerShell window 2:

```powershell
bun run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

If the API Worker is not running, signup and owner login will return HTTP 500 or show “Unable to reach the authentication service.”

## Owner-flow verification

1. Open `/owner/signup`.
2. Create an owner account.
3. Complete onboarding.
4. Confirm the approval-status page loads without the request error.
