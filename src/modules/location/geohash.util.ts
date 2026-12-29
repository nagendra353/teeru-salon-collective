const BASE32 = "0123456789bcdefghjkmnpqrstuvwxyz";

export type GeoPoint = { lat: number; lng: number };

export function encodeGeohash(lat: number, lng: number, precision = 6): string {
  if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
    throw new Error("Invalid latitude or longitude");
  }
  if (!Number.isInteger(precision) || precision < 1 || precision > 12) throw new Error("Precision must be between 1 and 12");
  let latRange: [number, number] = [-90, 90]; let lngRange: [number, number] = [-180, 180]; let even = true; let bits = 0; let value = 0; let output = "";
  while (output.length < precision) {
    const range = even ? lngRange : latRange; const coordinate = even ? lng : lat; const middle = (range[0] + range[1]) / 2;
    if (coordinate >= middle) { value = (value << 1) | 1; range[0] = middle; } else { value <<= 1; range[1] = middle; }
    even = !even; bits++;
    if (bits === 5) { output += BASE32[value]; bits = 0; value = 0; }
  }
  return output;
}

function decodeBounds(hash: string): { lat: [number, number]; lng: [number, number] } {
  let lat: [number, number] = [-90, 90]; let lng: [number, number] = [-180, 180]; let even = true;
  for (const char of hash) { const value = BASE32.indexOf(char.toLowerCase()); if (value < 0) throw new Error("Invalid geohash"); for (let bit = 4; bit >= 0; bit--) { const range = even ? lng : lat; const middle = (range[0] + range[1]) / 2; if ((value >> bit) & 1) range[0] = middle; else range[1] = middle; even = !even; } }
  return { lat, lng };
}

export function neighbors(geohash: string): string[] {
  if (!geohash) throw new Error("Geohash is required");
  const bounds = decodeBounds(geohash); const latStep = bounds.lat[1] - bounds.lat[0]; const lngStep = bounds.lng[1] - bounds.lng[0]; const precision = geohash.length;
  const center = { lat: (bounds.lat[0] + bounds.lat[1]) / 2, lng: (bounds.lng[0] + bounds.lng[1]) / 2 };
  const cells = new Set<string>();
  for (const latOffset of [-1, 0, 1]) for (const lngOffset of [-1, 0, 1]) { const lat = Math.max(-90, Math.min(90, center.lat + latOffset * latStep)); const lng = Math.max(-180, Math.min(180, center.lng + lngOffset * lngStep)); cells.add(encodeGeohash(lat, lng, precision)); }
  return [...cells];
}

export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const radians = (value: number) => value * Math.PI / 180; const dLat = radians(b.lat - a.lat); const dLng = radians(b.lng - a.lng); const x = Math.sin(dLat / 2) ** 2 + Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(dLng / 2) ** 2; return 6371.0088 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}
