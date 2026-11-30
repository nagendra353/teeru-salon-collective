import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { SalonCard } from "@/components/site/SalonCard";
import { DemoBadge } from "@/components/site/Reveal";
import { AUDIENCES, CATEGORIES, LOCALITIES, SALONS, startingPrice } from "@/data/teeru";

type S = { locality?: string | undefined; category?: string | undefined };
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
      <p className="mt-8 text-sm text-muted-foreground" aria-live="polite">{list.length} salon{list.length === 1 ? "" : "s"} found</p>
      {list.length ? (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.map((s) => <SalonCard key={s.id} salon={s} />)}</div>
      ) : (
        <div className="surface mt-4 p-12 text-center"><p className="font-display text-2xl">No salons match yet</p><button className="chip mt-4" onClick={() => { setQ(""); setAud(null); setMinRating(0); setMaxPrice(10000); set({ locality: undefined, category: undefined }); }}>Clear all filters</button></div>
      )}
    </div>
  );
}
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">{label}</p><div className="flex flex-wrap gap-2">{children}</div></div>;
}
function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" className="chip" data-active={on} aria-pressed={on} onClick={onClick}>{children}</button>;
}
