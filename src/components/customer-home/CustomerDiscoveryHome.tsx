import { Link } from "@tanstack/react-router";
import { CalendarDays, ChevronRight, MapPin, Search, Sparkles, UserRound } from "lucide-react";
import { useState } from "react";
import { images, SALONS } from "@/data/teeru";

const services = ["All", "Hair", "Spa", "Nails", "Facials"];

export function CustomerDiscoveryHome() {
  const [service, setService] = useState("All");
  const featured = SALONS[0];
  const nearby = SALONS.slice(1, 4);

  return (
    <main className="h-auto min-h-screen overflow-x-hidden bg-background lg:h-dvh lg:flex lg:flex-col lg:overflow-hidden">
      <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-3 lg:min-h-0 lg:flex-1 lg:px-6 lg:py-2">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <button className="flex w-fit items-center gap-2 rounded-full border border-border px-3 py-1.5 text-sm"><MapPin className="size-4 text-primary" /> Hyderabad <ChevronRight className="size-4 rotate-90" /></button>
          <div className="flex min-w-0 flex-1 items-center rounded-full border border-border bg-card px-4 py-0.5 lg:mx-2">
            <Search className="mr-3 size-5 shrink-0 text-primary" />
            <input className="w-full bg-transparent py-2 text-sm outline-none" placeholder="Search luxury salons, treatments, master stylists..." aria-label="Search salons, treatments and stylists" />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 lg:shrink-0 lg:pb-0" aria-label="Service categories">
            {services.map((item) => <button key={item} onClick={() => setService(item)} className="chip shrink-0 px-3 py-1.5 text-xs" data-active={service === item}>{item}</button>)}
          </div>
        </div>

        <div className="mt-3 hidden items-center justify-between text-sm text-muted-foreground lg:flex"><span>Discover your next look</span><span>Gachibowli · Hyderabad</span></div>

        <div className="mt-4 grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:pb-4">
          <article className="flex min-h-0 flex-col overflow-hidden rounded-3xl border border-primary/30 bg-card shadow-gold lg:col-span-7">
            <img src={featured.images?.[0] ?? images.salon1} alt={`${featured.name} salon interior`} className="w-full object-cover lg:flex-1 lg:min-h-[160px] lg:max-h-[38dvh]" />
            <div className="p-5 lg:shrink-0">
              <div className="flex items-start justify-between gap-4"><div><span className="eyebrow">Featured partner</span><h1 className="mt-2 font-display text-3xl">{featured.name}</h1><p className="mt-1 text-sm text-muted-foreground">{featured.locality} · Luxury treatments and master stylists</p></div><strong className="text-primary">{featured.rating} ★</strong></div>
              <div className="mt-4 flex flex-wrap items-center gap-2"><span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs text-emerald-300">Available today</span>{["14:30", "16:00", "17:30"].map((slot) => <span key={slot} className="rounded-full border border-border px-3 py-1 text-xs">{slot}</span>)}</div>
              <Link to={`/salons/${featured.id}`} className="mt-4 inline-flex rounded-full bg-primary px-5 py-3 text-sm text-primary-foreground">Instant book</Link>
            </div>
          </article>

          <div className="flex min-h-0 flex-col gap-4 lg:col-span-5">
            <Link to="/ai-preview" className="block shrink-0 rounded-3xl border border-primary/40 bg-gradient-to-br from-card to-plum p-4 shadow-gold"><Sparkles className="size-5 text-primary" /><h2 className="mt-3 font-display text-2xl">Try AI hairstyle</h2><p className="mt-1 text-sm text-muted-foreground">Preview your virtual makeover before booking.</p><span className="mt-4 inline-flex rounded-full bg-primary px-5 py-3 text-sm text-primary-foreground">Try AI hairstyle</span></Link>
            <section className="min-h-0 overflow-y-auto rounded-3xl border border-border bg-card p-5 lg:flex-1"><div className="flex items-center justify-between"><h2 className="font-display text-2xl">Nearby luxury salons</h2><Link to="/salons" className="text-sm text-primary">See all</Link></div><div className="mt-3 divide-y divide-border">{nearby.map((salon) => <Link key={salon.id} to={`/salons/${salon.id}`} className="flex items-center gap-3 py-2.5"><img src={salon.images?.[0] ?? images.salon2} alt="" className="size-10 rounded-xl object-cover" /><span className="min-w-0 flex-1"><strong className="block truncate text-sm">{salon.name}</strong><small className="text-muted-foreground">{salon.locality}</small></span><ChevronRight className="size-4 text-muted-foreground" /></Link>)}</div></section>
          </div>
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-5 py-3 backdrop-blur md:hidden"><div className="mx-auto flex max-w-md items-center justify-around text-xs text-muted-foreground"><Link to="/" className="flex flex-col items-center gap-1 text-primary"><Search className="size-4" />Explore</Link><Link to="/ai-preview" className="flex flex-col items-center gap-1"><Sparkles className="size-4" />AI Salon</Link><Link to="/profile" className="flex flex-col items-center gap-1"><CalendarDays className="size-4" />Bookings</Link><Link to="/profile" className="flex flex-col items-center gap-1"><UserRound className="size-4" />Profile</Link></div></nav>
    </main>
  );
}
