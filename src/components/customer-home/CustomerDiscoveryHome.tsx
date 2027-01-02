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
    <main className="min-h-screen bg-background">
      <header className="border-b border-border bg-background/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
          <Link to="/" className="font-display text-2xl tracking-[0.28em] text-primary">TEERU<span className="text-gold">.</span></Link>
          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <Link to="/" className="text-primary">Explore</Link>
            <Link to="/ai-preview">AI Salon</Link>
            <Link to="/salons">Partners</Link>
            <Link to="/salons">Concierge</Link>
            <Link to="/profile">Bookings</Link>
          </nav>
          <Link to="/profile" aria-label="Open profile" className="rounded-full border border-border p-2 text-primary"><UserRound className="size-4" /></Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-6 md:px-8 md:py-10">
        <div className="flex items-center justify-between gap-3">
          <button className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm"><MapPin className="size-4 text-primary" /> Hyderabad <ChevronRight className="size-4 rotate-90" /></button>
          <span className="hidden text-sm text-muted-foreground sm:block">Discover your next look</span>
        </div>

        <div className="mt-6 flex items-center rounded-full border border-border bg-card px-5 py-1">
          <Search className="mr-3 size-5 text-primary" />
          <input className="w-full bg-transparent py-3 text-sm outline-none" placeholder="Search luxury salons, treatments, master stylists..." aria-label="Search salons, treatments and stylists" />
        </div>

        <div className="mt-5 flex gap-2 overflow-x-auto pb-2" aria-label="Service categories">
          {services.map((item) => <button key={item} onClick={() => setService(item)} className="chip shrink-0 px-4 py-2 text-sm" data-active={service === item}>{item}</button>)}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <article className="overflow-hidden rounded-3xl border border-primary/30 bg-card shadow-gold">
            <img src={featured.images?.[0] ?? images.salon1} alt={`${featured.name} salon interior`} className="aspect-[16/8] w-full object-cover" />
            <div className="p-5 md:p-7">
              <div className="flex items-start justify-between gap-4"><div><span className="eyebrow">Featured partner</span><h1 className="mt-2 font-display text-3xl">{featured.name}</h1><p className="mt-1 text-sm text-muted-foreground">{featured.locality} · Luxury treatments and master stylists</p></div><strong className="text-primary">{featured.rating} ★</strong></div>
              <div className="mt-5 flex flex-wrap items-center gap-2"><span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs text-emerald-300">Available today</span>{["14:30", "16:00", "17:30"].map((slot) => <span key={slot} className="rounded-full border border-border px-3 py-1 text-xs">{slot}</span>)}</div>
              <Link to={`/salons/${featured.id}`} className="mt-5 inline-flex rounded-full bg-primary px-5 py-3 text-sm text-primary-foreground">Instant book</Link>
            </div>
          </article>

          <div className="space-y-6">
            <Link to="/ai-preview" className="block rounded-3xl border border-primary/40 bg-gradient-to-br from-card to-plum p-6 shadow-gold"><Sparkles className="size-5 text-primary" /><h2 className="mt-4 font-display text-3xl">Try AI hairstyle</h2><p className="mt-2 text-sm text-muted-foreground">Preview your virtual makeover before booking.</p><span className="mt-5 inline-flex rounded-full bg-primary px-5 py-3 text-sm text-primary-foreground">Try AI hairstyle</span></Link>
            <section className="rounded-3xl border border-border bg-card p-6"><div className="flex items-center justify-between"><h2 className="font-display text-2xl">Nearby luxury salons</h2><Link to="/salons" className="text-sm text-primary">See all</Link></div><div className="mt-4 divide-y divide-border">{nearby.map((salon) => <Link key={salon.id} to={`/salons/${salon.id}`} className="flex items-center gap-3 py-3"><img src={salon.images?.[0] ?? images.salon2} alt="" className="size-12 rounded-xl object-cover" /><span className="min-w-0 flex-1"><strong className="block truncate text-sm">{salon.name}</strong><small className="text-muted-foreground">{salon.locality}</small></span><ChevronRight className="size-4 text-muted-foreground" /></Link>)}</div></section>
          </div>
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-5 py-3 backdrop-blur md:hidden"><div className="mx-auto flex max-w-md items-center justify-around text-xs text-muted-foreground"><Link to="/" className="flex flex-col items-center gap-1 text-primary"><Search className="size-4" />Explore</Link><Link to="/ai-preview" className="flex flex-col items-center gap-1"><Sparkles className="size-4" />AI Salon</Link><Link to="/profile" className="flex flex-col items-center gap-1"><CalendarDays className="size-4" />Bookings</Link><Link to="/profile" className="flex flex-col items-center gap-1"><UserRound className="size-4" />Profile</Link></div></nav>
    </main>
  );
}
