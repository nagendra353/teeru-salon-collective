import { encodeGeohash } from "../src/modules/location/geohash.util";

// TODO(assumption): Run this script through the project's D1 migration tooling; it emits SQL so it stays provider-neutral.
console.log("Backfill requires a D1 connection. Use the generated statements below with wrangler d1 execute.");
console.log("SELECT id, latitude, longitude FROM business_profiles WHERE geohash IS NULL AND latitude IS NOT NULL AND longitude IS NOT NULL;");
console.log("Example:", encodeGeohash(17.4483, 78.3915));
