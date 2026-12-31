# Teeru Location Discovery Flow

This document is the single reference for the customer location flow.

## Request path

```text
Customer opens /salons
        |
        v
GET /api/teeru/account
        |
        +-- location is null -> show /location prompt
        |
        +-- location exists -> query nearby salons

GPS or manual selection
        |
        v
POST /api/teeru/users/me/location
        |
        v
users.location_* + users.geohash are saved in D1
        |
        v
GET /api/teeru/salons/nearby?lat=...&lng=...&radiusKm=5
        |
        v
JSON response: { salons, radiusKm }
```

## Route ownership

| Route | File | Responsibility |
| --- | --- | --- |
| `GET /api/teeru/account` | `src/routes/api.teeru.account.ts` | Return the signed-in customer and saved location |
| `POST /api/teeru/users/me/location` | `src/routes/api.teeru.users.me.location.ts` | Validate and save GPS/manual location |
| `GET /api/teeru/salons/nearby` | `src/routes/api.teeru.salons.nearby.ts` | Return active approved salons inside the radius |
| Unknown `/api/*` | `src/routes/api.$.ts` | Return JSON `404`, never the SPA HTML |

All route files delegate business logic to `src/lib/teeru-api.server.ts`. Do not duplicate SQL or distance logic inside route files.

## Frontend pages

- `src/routes/salons.index.tsx` loads the account and nearby salons.
- `src/routes/location.tsx` handles GPS, manual entry, errors, and skip.
- `src/lib/client-api.ts` controls the API origin. Production uses same-origin requests.

## Verification checklist

1. Signup returns `201` JSON and sets the session cookie.
2. Account returns `location_*: null` for a new customer.
3. Location save returns `200` JSON for valid coordinates.
4. Account reload returns the saved coordinates and label.
5. Nearby returns `200 application/json`, including an empty `salons` array when no salon is within 5 km.
6. An unknown `/api/*` path returns JSON `404`, not the Teeru HTML shell.

The Teeru visual theme is defined in the existing style and component files. This flow change does not alter colors, typography, layout, or content styling.

