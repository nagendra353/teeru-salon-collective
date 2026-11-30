import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Clock, MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoBadge } from "@/components/site/Reveal";
import { formatINR, getSalon } from "@/data/teeru";

export const Route = createFileRoute("/salons/$salonId")({
  loader: ({ params }) => { const s = getSalon(params.salonId); if (!s) throw notFound(); return s; },
  head: ({ loaderData }) => ({ meta: [
    { title: loaderData ? `${loaderData.name}, ${loaderData.locality} — TEERU` : "Salon — TEERU" },
    { name: "description", content: loaderData?.blurb ?? "Salon details" },
    { property: "og:title", content: loaderData ? `${loaderData.name} — TEERU` : "Salon — TEERU" },
    { property: "og:description", content: loaderData?.blurb ?? "Salon details" },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Detail,
});

function Detail() {
  const s = Route.useLoaderData();
  return (
    <div className="mx-auto max-w-7xl px-5 py-10 md:px-8">
      <div className="grid gap-3 md:grid-cols-3">
        {s.images.map((src, i) => <img key={i} src={src} alt={`${s.name} gallery ${i + 1} (sample)`} className={`w-full rounded-2xl border border-border object-cover ${i === 0 ? "aspect-[4/3] md:col-span-2 md:row-span-2 md:aspect-auto md:h-full" : "aspect-[4/3]"}`} />)}
      </div>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <DemoBadge>Sample salon</DemoBadge>
          <h1 className="mt-3 text-5xl">{s.name}</h1>
          <p className="mt-3 text-muted-foreground">{s.blurb}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><MapPin className="size-4" />{s.address}</span>
            <span className="flex items-center gap-1"><Clock className="size-4" />{s.hours.label}</span>
            <span className="flex items-center gap-1"><Star className="size-4 fill-primary text-primary" />{s.rating} ({s.reviewCount})</span>
          </div>
          <h2 className="mt-10 text-3xl">Service menu</h2>
          <ul className="mt-4 divide-y divide-border">
            {s.services.map((x) => (
              <li key={x.id} className="flex items-center justify-between gap-4 py-4">
                <div><p className="font-medium">{x.name}</p><p className="text-xs text-muted-foreground">{x.category} · {x.durationMin} min</p></div>
                <div className="flex items-center gap-3"><span className="text-primary">{formatINR(x.price)}</span>
                  <Button asChild size="sm" variant="line"><Link to="/book/$salonId" params={{ salonId: s.id }} search={{ service: x.id }}>Book</Link></Button></div>
              </li>
            ))}
          </ul>
          <h2 className="mt-10 text-3xl">Reviews <span className="text-base text-muted-foreground">(sample)</span></h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {s.reviews.map((r) => <div key={r.name} className="surface p-5"><p className="text-sm text-primary">{"★".repeat(r.rating)}</p><p className="mt-2">{r.text}</p><p className="mt-3 text-xs text-muted-foreground">{r.name} · {r.date}</p></div>)}
          </div>
        </div>
        <aside className="surface h-fit p-6 lg:sticky lg:top-24">
          <p className="eyebrow">Stylists</p>
          <ul className="mt-3 space-y-2 text-sm">{s.stylists.map((st) => <li key={st.id}>{st.name} <span className="text-muted-foreground">· {st.role}</span></li>)}</ul>
          <Button asChild variant="gold" size="xl" className="mt-6 w-full"><Link to="/book/$salonId" params={{ salonId: s.id }} search={{ service: undefined }}>Book an appointment</Link></Button>
        </aside>
      </div>
    </div>
  );
}
