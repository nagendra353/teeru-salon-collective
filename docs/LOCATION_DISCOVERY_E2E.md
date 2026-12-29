# Location-aware discovery E2E path

## User path

1. Customer submits signup.
   - Checkpoint: account is created and session cookie exists.
   - Expected: customer is sent to `/location`, not forced to provide location during signup.
2. Customer selects **Use my current location**.
   - Checkpoint: browser geolocation permission is granted.
   - Expected: `POST /api/v1/users/me/location` returns `200` with `source: "gps"`.
3. Customer lands on `/salons`.
   - Checkpoint: `GET /api/v1/salons/nearby?lat=...&lng=...` is called.
   - Expected: returned salons are sorted by `distanceKm` ascending.
4. Customer repeats signup and selects **Skip for now**.
   - Checkpoint: no location request is sent.
   - Expected: customer reaches `/salons` and sees the normal directory.
5. Customer enters manual location.
   - Checkpoint: request uses `source: "manual"` and stores label/city/pincode.
   - Expected: the next discovery request uses the saved coordinates.

## API mapping

| Step | Endpoint | Storage |
|---|---|---|
| Save location | `POST /api/v1/users/me/location` | `users.location_*`, `users.geohash` |
| Nearby results | `GET /api/v1/salons/nearby` | `business_profiles.lat/lng/geohash/is_active`; default radius is 5 km |
| Existing directory fallback | `GET /api/teeru/salons` | approved live businesses |

## Failure checkpoints

- Denied GPS permission: show manual entry and keep the user on `/location`.
- Invalid coordinates: return `400`; do not write partial location data.
- Unauthenticated save: return `401`; send the user to sign in.
- No nearby salons: show the existing directory/empty state; location is never a signup gate.
- Radius boundary: salons with `distanceKm > 5` are excluded by default.

## Local verification

Run the project E2E command after Device Guard allows the executables in `node_modules/.bin`:

```powershell
npm.cmd run test:e2e
```
