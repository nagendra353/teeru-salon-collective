import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { DemoBadge } from "@/components/site/Reveal";
import { Clock, MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AUDIENCES, CATEGORIES, LOCALITIES, images } from "@/data/teeru";
import { salonMapsUrl } from "@/lib/maps";

type S = { locality?: string | undefined; category?: string | undefined };
type ApprovedHour = { day: string; is_open: number; opens_at?: string | null; closes_at?: string | null };
type ApprovedStaff = { name: string; role?: string | null };
type ApprovedSalon = { id: string; name: string; city?: string | null; locality?: string | null; pin_code?: string | null; address?: string | null; contact_phone?: string | null; hours?: ApprovedHour[]; staff?: ApprovedStaff[]; holidays?: string[]; services?: { name?: string; price_minor?: number }[] };
export const Route = createFileRoute("/salons/")({
  validateSearch: (s: Record<string, unknown>): S => ({
    locality: typeof s["locality"] === "string" ? s["locality"] : undefined,
    category: typeof s["category"] === "string" ? s["category"] : undefined,
  }),
  head: () => ({ meta: [
    { title: "Discover salons in Hyderabad — TEERU" },
    { name: "description", content: "Browse salons in Gachibowli, Kondapur, Tellapur, Madhapur and more. Filter by service, rating and price." },
    { property: "og:title", content: "Discover salons in Hyderabad — TEERU" },
    { property: "og:description", content: "Filter salons by locality, service, rating and price." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Salons,
});

function Salons() {
  const { locality, category } = Route.useSearch();
  const nav = useNavigate({ from: "/salons/" });
  const [q, setQ] = useState("");
  const [aud, setAud] = useState<string | null>(null);
  const [minRating, setMinRating] = useState(0);
  const [maxPrice, setMaxPrice] = useState(10000);
  const [approved, setApproved] = useState<ApprovedSalon[]>([]);
  const [approvedLoading, setApprovedLoading] = useState(true);
  useEffect(() => {
    let active = true;
    fetch("/api/teeru/salons").then((r) => r.ok ? r.json() : { salons: [] }).then((data: { salons?: ApprovedSalon[] }) => { if (active) setApproved(Array.isArray(data.salons) ? data.salons : []); }).catch(() => { if (active) setApproved([]); }).finally(() => { if (active) setApprovedLoading(false); });
    return () => { active = false; };
  }, []);
  const visibleApproved = useMemo(() => approved.filter((s) => {
    const services = s.services ?? [];
    const prices = services.map(service => Number(service.price_minor ?? 0) / 100).filter(Boolean);
    const ratingValue = Number((s as ApprovedSalon & { rating?: number }).rating ?? 0);
    return (!locality || s.locality === locality) && (!category || services.some(service => (service.name ?? "").toLowerCase().includes(category.toLowerCase()))) && (!q || `${s.name} ${s.locality ?? ""} ${s.city ?? ""}`.toLowerCase().includes(q.toLowerCase())) && (!minRating || !ratingValue || ratingValue >= minRating) && (!maxPrice || maxPrice === 10000 || !prices.length || Math.min(...prices) <= maxPrice);
  }), [approved, locality, category, q, minRating, maxPrice]);
  const list: never[] = [];
  const set = (p: S) => nav({ search: (prev) => ({ ...prev, ...p }) });

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
      <p className="eyebrow">Discover</p>
      <div className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="mt-2 text-5xl">Find a salon near you</h1><p className="mt-3 max-w-xl text-muted-foreground">Browse verified Teeru salons, compare details, and book an available slot.</p></div></div>
      <div className="surface mt-8 space-y-5 p-5">
        <label className="block text-sm">Search<Input className="mt-2" placeholder="Salon name or locality" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <div className="grid gap-4 md:grid-cols-2"><label className="block text-sm">Locality<select className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-3" value={locality ?? ""} onChange={e => set({ locality: e.target.value || undefined })}><option value="">Any locality</option>{LOCALITIES.map(l => <option key={l} value={l}>{l}</option>)}</select></label><label className="block text-sm">Service<select className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-3" value={category ?? ""} onChange={e => set({ category: e.target.value || undefined })}><option value="">Any service</option>{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></label></div>
        <Row label="Audience"><Chip on={!aud} onClick={() => setAud(null)}>Everyone</Chip>{AUDIENCES.filter(a => a.id !== "kids").map((a) => <Chip key={a.id} on={aud === a.id} onClick={() => setAud(a.id)}>{a.label}</Chip>)}</Row>
        <div className="grid gap-4 md:grid-cols-3">
          <Row label="Rating">{[0, 4.5, 4.7, 4.8].map((r) => <Chip key={r} on={minRating === r} onClick={() => setMinRating(r)}>{r ? `${r}+` : "Any"}</Chip>)}</Row>
          <Row label="Starting price">{[10000, 500, 1000, 2000].map((p) => <Chip key={p} on={maxPrice === p} onClick={() => setMaxPrice(p)}>{p === 10000 ? "Any" : `≤ ₹${p}`}</Chip>)}</Row>
        </div>
      </div>
      {true && (
        <section className="mt-10" aria-labelledby="approved-salons">
          <div className="flex items-end justify-between gap-3"><div><p className="eyebrow">Live directory</p><h2 id="approved-salons" className="mt-2 text-3xl">Approved salons</h2></div><span className="chip" data-active="true">{approved.length} live</span></div>
          {approvedLoading ? <div className="surface mt-4 p-6 text-sm text-muted-foreground">Loading approved salons…</div> : <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{approved.map((salon) => <ApprovedSalonCard key={salon.id} salon={salon} />)}</div>}</section>
      )}
      <p className="mt-10 text-sm text-muted-foreground" aria-live="polite">{visibleApproved.length} verified salon{visibleApproved.length === 1 ? "" : "s"} found</p>
      {true ? (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.map((s) => <SalonCard key={s.id} salon={s} />)}</div>
      ) : (
        <div className="surface mt-4 p-12 text-center"><p className="font-display text-2xl">No salons match yet</p><button className="chip mt-4" onClick={() => { setQ(""); setAud(null); setMinRating(0); setMaxPrice(10000); set({ locality: undefined, category: undefined }); }}>Clear all filters</button></div>
      )}
    </div>
  );
}
function ApprovedSalonCard({ salon }: { salon: ApprovedSalon }) {
  const [expanded, setExpanded] = useState(false);
  const hours = (salon.hours ?? []).filter((h) => h.is_open && h.opens_at && h.closes_at);
  const hoursLabel = hours[0] ? `${hours[0].opens_at}–${hours[0].closes_at}` : "Hours on details";
  return <article className="surface group flex flex-col overflow-hidden transition-transform hover:-translate-y-1">
    <div className="relative aspect-[4/3] overflow-hidden"><img src={images.salon2} alt={`${salon.name} salon interior`} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" /><div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-card to-transparent" /><span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-background/80 px-2.5 py-1 text-xs backdrop-blur"><Star className="size-3.5 fill-primary text-primary" /> Approved</span></div>
    <div className="flex flex-1 flex-col p-5"><h3 className="text-2xl font-medium">{salon.name}</h3><p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="size-3.5" /> {salon.city || "Hyderabad"}</p><div className="mt-3 flex flex-wrap gap-1.5"><span className="rounded-full border border-border px-2 py-0.5 text-[0.7rem] text-muted-foreground">Approved salon</span><span className="rounded-full border border-border px-2 py-0.5 text-[0.7rem] text-muted-foreground">Live listing</span></div><div className="mt-4 flex items-center justify-between text-sm"><span className="flex items-center gap-1.5 text-muted-foreground"><Clock className="size-3.5" /> {hoursLabel}</span><span className="text-primary">View pricing</span></div>
      <div className="mt-5 grid grid-cols-2 gap-2 pt-1"><Button asChild variant="line"><Link to="/salons/$salonId" params={{ salonId: salon.id }}>View details</Link></Button><Button asChild variant="gold"><Link to="/book/$salonId" params={{ salonId: salon.id }}>Book now</Link></Button></div>
      <a className="mt-3 inline-flex items-center justify-center gap-2 text-sm text-primary underline-offset-4 hover:underline" href={salonMapsUrl([salon.name, salon.address, salon.locality, salon.city, salon.pin_code])} target="_blank" rel="noreferrer" aria-label={`Get directions to ${salon.name}`}><MapPin className="size-4" /> Get directions</a>
      {expanded && <div className="mt-5 space-y-3 border-t border-border pt-4 text-sm"><div><p className="font-medium">Opening hours</p>{hours.length ? <ul className="mt-2 space-y-1 text-muted-foreground">{hours.map((h) => <li key={h.day}>{h.day}: {h.opens_at}–{h.closes_at}</li>)}</ul> : <p className="mt-1 text-muted-foreground">Hours not provided</p>}</div>{salon.contact_phone && <p className="text-muted-foreground">Contact: {salon.contact_phone}</p>}{(salon.staff ?? []).length > 0 && <div><p className="font-medium">Team</p><p className="mt-1 text-muted-foreground">{salon.staff!.map((member) => member.name).join(", ")}</p></div>}{salon.address && <p className="text-muted-foreground">{salon.address}</p>}</div>}
    </div></article>;
}
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">{label}</p><div className="flex flex-wrap gap-2">{children}</div></div>;
}
function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" className="chip" data-active={on} aria-pressed={on} onClick={onClick}>{children}</button>;
}
