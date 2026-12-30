import { createFileRoute } from "@tanstack/react-router";
import { haversineKm } from "@/modules/location/geohash.util";

export const Route = createFileRoute("/api/teeru/salons/nearby")({ server: { handlers: { GET: async ({ request, context }: any) => {
  try {
    const runtime = context ?? {}; const env = runtime.cloudflare?.env ?? runtime.cloudflare?.context?.env ?? runtime.env ?? (globalThis as any).__CLOUDFLARE_ENV__;
    const db = env?.TEERU_DB; if (!db) return Response.json({ error: "Database binding is unavailable." }, { status: 503 });
    const query = new URL(request.url).searchParams; const lat = Number(query.get("lat")); const lng = Number(query.get("lng")); const radiusKm = Math.min(Math.max(Number(query.get("radiusKm") ?? 5) || 5, 1), 50);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) return Response.json({ error: "Valid lat and lng are required." }, { status: 400 });
    const result = await db.prepare("SELECT b.id,b.name,b.status,b.updated_at,p.address,p.city,p.locality,p.pin_code,p.contact_phone,p.latitude,p.longitude FROM businesses b LEFT JOIN business_profiles p ON p.business_id=b.id WHERE b.status='approved' AND COALESCE(p.is_live,1)=1 AND p.latitude IS NOT NULL AND p.longitude IS NOT NULL").all();
    const salons = (result.results ?? []).map((s: any) => ({ ...s, distanceKm: haversineKm({ lat, lng }, { lat: Number(s.latitude), lng: Number(s.longitude) }) })).filter((s: any) => s.distanceKm <= radiusKm).sort((a: any, b: any) => a.distanceKm - b.distanceKm).map((s: any) => ({ ...s, distanceKm: Math.round(s.distanceKm * 10) / 10 }));
    return Response.json({ salons, radiusKm });
  } catch (error) { console.error("NEARBY SALONS ERROR", error); return Response.json({ error: "Unable to load nearby salons." }, { status: 500 }); }
} } } });
