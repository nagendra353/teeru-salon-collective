import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { SalonCard } from "@/components/site/SalonCard";
import { DemoBadge } from "@/components/site/Reveal";
import { AUDIENCES, CATEGORIES, LOCALITIES, SALONS, startingPrice } from "@/data/teeru";

type S = { locality?: string | undefined; category?: string | undefined };
type ApprovedHour = { day: string; is_open: number; opens_at?: string | null; closes_at?: string | null };
type ApprovedStaff = { name: string; role?: string | null };
type ApprovedSalon = { id: string; name: string; city?: string | null; address?: string | null; contact_phone?: string | null; hours?: ApprovedHour[]; staff?: ApprovedStaff[]; holidays?: string[] };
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
  const list = useMemo(() => SALONS.filter((s) =>
    (!locality || s.locality === locality) &&
    (!category || s.services.some((x) => x.category === category)) &&
    (!aud || s.audiences.includes(aud as never)) &&
    s.rating >= minRating && startingPrice(s) <= maxPrice &&
    (!q || `${s.name} ${s.locality}`.toLowerCase().includes(q.toLowerCase()))), [locality, category, aud, minRating, maxPrice, q]);
  const set = (p: S) => nav({ search: (prev) => ({ ...prev, ...p }) });

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
      <p className="eyebrow">Discover</p>
      <div className="flex flex-wrap items-end justify-between gap-3"><h1 className="mt-2 text-5xl">Salons in Hyderabad</h1><DemoBadge>Sample listings</DemoBadge></div>
      <div className="surface mt-8 space-y-5 p-5">
        <label className="block text-sm">Search<Input className="mt-2" placeholder="Salon name or locality" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <Row label="Locality"><Chip on={!locality} onClick={() => set({ locality: undefined })}>All</Chip>{LOCALITIES.map((l) => <Chip key={l} on={locality === l} onClick={() => set({ locality: l })}>{l}</Chip>)}</Row>
        <Row label="Service"><Chip on={!category} onClick={() => set({ category: undefined })}>All</Chip>{CATEGORIES.map((c) => <Chip key={c} on={category === c} onClick={() => set({ category: c })}>{c}</Chip>)}</Row>
        <Row label="For"><Chip on={!aud} onClick={() => setAud(null)}>Everyone</Chip>{AUDIENCES.map((a) => <Chip key={a.id} on={aud === a.id} onClick={() => setAud(a.id)}>{a.label}</Chip>)}</Row>
        <div className="grid gap-4 sm:grid-cols-2">
          <Row label="Rating">{[0, 4.5, 4.7, 4.8].map((r) => <Chip key={r} on={minRating === r} onClick={() => setMinRating(r)}>{r ? `${r}+` : "Any"}</Chip>)}</Row>
          <Row label="Starting price">{[10000, 500, 1000, 2000].map((p) => <Chip key={p} on={maxPrice === p} onClick={() => setMaxPrice(p)}>{p === 10000 ? "Any" : `≤ ₹${p}`}</Chip>)}</Row>
        </div>
      </div>
      {(approvedLoading || approved.length > 0) && (
        <section className="mt-10" aria-labelledby="approved-salons">
          <div className="flex items-end justify-between gap-3"><div><p className="eyebrow">Live directory</p><h2 id="approved-salons" className="mt-2 text-3xl">Approved salons</h2></div><span className="chip" data-active="true">{approved.length} live</span></div>
          {approvedLoading ? <div className="surface mt-4 p-6 text-sm text-muted-foreground">Loading approved salons…</div> : <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{approved.map((salon) => <ApprovedSalonCard key={salon.id} salon={salon} />)}</div>}</section>
      )}
      <p className="mt-10 text-sm text-muted-foreground" aria-live="polite">{list.length} sample salon{list.length === 1 ? "" : "s"} found</p>
      {list.length ? (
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
  return <article className="surface p-6"><div className="flex items-start justify-between gap-3"><h3 className="font-display text-2xl">{salon.name}</h3><span className="rounded-full border border-primary/40 px-2 py-1 text-xs text-primary">Approved</span></div><p className="mt-3 text-sm text-muted-foreground">{salon.city || "Hyderabad"}</p>{salon.address && <p className="mt-1 text-sm text-muted-foreground">{salon.address}</p>}{salon.contact_phone && <p className="mt-4 text-sm">Contact: {salon.contact_phone}</p>}<button type="button" className="mt-5 inline-flex rounded-full border border-primary/50 px-4 py-2 text-sm text-primary transition hover:bg-primary hover:text-primary-foreground" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded}>{expanded ? "Hide details" : "View details"}</button>{expanded && <div className="mt-5 space-y-3 border-t border-border pt-4 text-sm"><div><p className="font-medium">Opening hours</p>{hours.length ? <ul className="mt-2 space-y-1 text-muted-foreground">{hours.map((h) => <li key={h.day}>{h.day}: {h.opens_at}–{h.closes_at}</li>)}</ul> : <p className="mt-1 text-muted-foreground">Hours not provided</p>}</div>{(salon.staff ?? []).length > 0 && <div><p className="font-medium">Team</p><p className="mt-1 text-muted-foreground">{salon.staff!.map((member) => member.name).join(", ")}</p></div>}{salon.holidays && salon.holidays.length > 0 && <p className="text-muted-foreground">Holidays: {salon.holidays.join(", ")}</p>}<p className="text-xs text-muted-foreground">Bookings open after approval.</p></div>}</article>;
}
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">{label}</p><div className="flex flex-wrap gap-2">{children}</div></div>;
}
function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" className="chip" data-active={on} aria-pressed={on} onClick={onClick}>{children}</button>;
}
