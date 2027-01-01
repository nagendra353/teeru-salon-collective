import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, CalendarCheck, Camera, CheckCircle2, Crown, DoorOpen, MapPin, Scissors, Search, ShieldCheck, Sparkles, Star, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";
import { DemoBadge, Reveal, SectionHead } from "@/components/site/Reveal";
import { CATEGORIES, images, LOCALITIES, SALONS, TESTIMONIALS } from "@/data/teeru";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TEERU — Your look. Your salon. Your time." },
      { name: "description", content: "Discover Hyderabad salons by locality, compare prices and ratings, book online, preview hairstyles and earn Teeru Points rewards." },
      { property: "og:title", content: "TEERU — Your look. Your salon. Your time." },
      { property: "og:description", content: "Hyderabad's premium salon discovery and booking experience." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

export function ServiceFirstHero() {
  const navigate = useNavigate({ from: "/" });
  const [search, setSearch] = useState("");
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -60]);
  const y2 = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -120]);
  const y3 = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -30]);
  const fade = (d: number) => ({ initial: reduce ? false : { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease: [0.22, 1, 0.36, 1] as const } });

  const services = ["Haircut", "Hair colour", "Hair spa", "Bridal"];
  const serviceCategory = (value: string) => value === "Hair colour" ? "Colour" : value === "Hair spa" ? "Spa & Skin" : value;

  return (
    <section className="relative overflow-hidden bg-espresso">
      <SalonWalkFilm />
      <div className="relative z-10 mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl items-center gap-12 px-5 py-20 md:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
        <motion.div {...fade(0.2)} className="max-w-2xl">
          <p className="eyebrow">Hyderabad salon discovery</p>
          <h1 className="mt-5 font-display text-5xl leading-[0.98] sm:text-6xl lg:text-7xl">Your next look starts <em className="text-gold">here.</em></h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">Find the right salon, service and time without scrolling through endless listings.</p>
          <form className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row" onSubmit={(event) => { event.preventDefault(); navigate({ to: "/salons" }); }}>
            <div className="flex flex-1 items-center rounded-full border border-border bg-background/80 px-5 py-1 shadow-xl backdrop-blur-sm">
              <Search className="mr-3 size-5 shrink-0 text-primary" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground" placeholder="Search a salon or service" aria-label="Search a salon or service" />
            </div>
            <Button type="submit" variant="gold" size="xl">Search <ArrowRight /></Button>
          </form>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">Popular</span>
            {services.map((service) => <Link key={service} to="/salons" search={{ category: serviceCategory(service) }} className="chip px-4 py-2 text-xs">{service}</Link>)}
          </div>
          <Button asChild variant="outline" size="lg" className="mt-8"><Link to="/salons">Explore salons <ArrowRight /></Link></Button>
        </motion.div>
        <motion.div {...fade(0.45)} className="hidden lg:block">
          <div className="relative overflow-hidden rounded-[2rem] border border-primary/40 shadow-gold">
            <img src={images.salon1} alt="Featured salon interior" className="aspect-[4/5] w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/80 to-transparent p-7 pt-24">
              <p className="eyebrow">Featured salon</p>
              <h2 className="mt-2 font-display text-3xl">Maison Noir</h2>
              <p className="mt-1 text-sm text-muted-foreground">Gachibowli · 4.9 ★ · Colour studio</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

const WALK_FILM = "/teeru-walkin.mp4";

function Hero() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const fade = (d: number) => ({ initial: reduce ? false : { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease: [0.22, 1, 0.36, 1] as const } });
  return <section className="relative flex min-h-[calc(100svh-4rem)] items-end overflow-hidden bg-espresso"><SalonWalkFilm /><div className="relative z-10 mx-auto grid w-full max-w-7xl items-end px-5 pb-10 pt-20 text-center md:px-8 md:pb-14 lg:pb-16"><div className="mx-auto max-w-5xl"><motion.div {...fade(0.3)} className="flex justify-center"><Button asChild variant="gold" size="xl"><Link to="/login">Get started <ArrowRight /></Link></Button></motion.div></div></div></section>;
}

function SalonWalkFilm() {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (reduce) return;
    const timer = window.setTimeout(() => {
      const video = videoRef.current;
      if (!video || video.src) return;
      video.src = WALK_FILM;
      video.load();
      void video.play().catch(() => undefined);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [reduce]);
  return <div className="pointer-events-none absolute inset-0" aria-label="Teeru salon walk-in film">
    <video ref={videoRef} className="absolute inset-0 size-full object-cover object-[56%_50%] md:object-[54%_50%]" muted playsInline loop preload="none" aria-hidden="true" />
    <div className="absolute inset-0 bg-gradient-to-r from-background via-background/65 to-background/20" aria-hidden="true" />
    <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-background/25" aria-hidden="true" />
  </div>;
}

function Home() {
  return (
    <>
      <Hero />
      <SalonJourney />
      <section className="border-y border-border bg-espresso/60">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-8 md:grid-cols-4 md:px-8">
          {[
            [MapPin, "8 localities", "Across West Hyderabad"],
            [Search, "Compare honestly", "Prices, ratings & hours"],
            [CalendarCheck, "Book in 60s", "Pick a slot that suits you"],
            [Crown, "Earn on repeat", "Teeru Points rewards"],
          ].map(([Icon, t, s]) => {
            const I = Icon as typeof MapPin;
            return <div key={t as string} className="flex items-start gap-3"><I className="mt-0.5 size-5 shrink-0 text-primary" /><div><p className="text-sm font-semibold">{t as string}</p><p className="text-xs text-muted-foreground">{s as string}</p></div></div>;
          })}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <SectionHead eyebrow="Customer home" title={<>Find your next <em className="text-gold">best look.</em></>} sub="Start with the experience that fits you. Discover salons, preview a hairstyle, or manage your Teeru Points after signing in." />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <Link to="/discover" className="surface group p-7"><Search className="size-6 text-primary" /><h2 className="mt-7 font-display text-3xl">Discover salons</h2><p className="mt-3 text-sm text-muted-foreground">Browse by locality, service, price and rating.</p><span className="mt-6 inline-flex text-sm text-primary">Open discover <ArrowRight className="ml-2 size-4" /></span></Link>
          <Link to="/ai-preview" className="surface group p-7"><Sparkles className="size-6 text-primary" /><h2 className="mt-7 font-display text-3xl">AI hairstyle</h2><p className="mt-3 text-sm text-muted-foreground">Preview a style before booking.</p><span className="mt-6 inline-flex text-sm text-primary">Try a preview <ArrowRight className="ml-2 size-4" /></span></Link>
          <Link to="/prive" className="surface group p-7"><Crown className="size-6 text-primary" /><h2 className="mt-7 font-display text-3xl">Teeru Points</h2><p className="mt-3 text-sm text-muted-foreground">View rewards and member benefits.</p><span className="mt-6 inline-flex text-sm text-primary">View points <ArrowRight className="ml-2 size-4" /></span></Link>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <SectionHead eyebrow="Services" title="What are you in for?" />
        <div className="mt-8 flex flex-wrap gap-3">
          {CATEGORIES.map((c) => (
            <Link key={c} to="/salons" search={{ category: c }} className="chip px-5 py-2.5 text-sm">{c}</Link>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-espresso/60">
        <div className="mx-auto max-w-7xl px-5 py-24 md:px-8">
          <SectionHead center eyebrow="How it works" title="Three steps to a better appointment" />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {[
              ["01", "Discover", "Browse salons by locality, service, price and rating."],
              ["02", "Preview", "Try a hairstyle on your own photo before you go."],
              ["03", "Book & earn", "Choose a stylist and slot, then collect Points."],
            ].map(([n, t, d], i) => (
              <Reveal key={n} delay={i * 0.1} className="surface p-8">
                <p className="font-display text-5xl text-gold">{n}</p>
                <h3 className="mt-6 text-2xl">{t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 md:px-8 lg:grid-cols-2">
        <Reveal className="relative">
          <div className="grid grid-cols-2 gap-4">
            <div className="overflow-hidden rounded-3xl border border-border"><img src={images.man} alt="Sample: before — your photo" loading="lazy" decoding="async" width={896} height={1152} className="aspect-[3/4] w-full object-cover grayscale-[40%]" /></div>
            <div className="mt-10 overflow-hidden rounded-3xl border border-primary/40 shadow-gold"><img src={images.man} alt="Sample: after — styled preview" loading="lazy" decoding="async" width={896} height={1152} className="aspect-[3/4] w-full object-cover saturate-125" /></div>
          </div>
          <span className="absolute left-3 top-3"><DemoBadge>Demo preview</DemoBadge></span>
        </Reveal>
        <div>
          <SectionHead eyebrow="AI hairstyle preview" title={<>See it <em className="text-gold">before</em> you book it.</>} sub="Upload a photo, pick from curated styles for men, women and kids, and compare before and after. Browse category-wise references and try the closest supported AI hair shape." />
          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex gap-3"><Wand2 className="size-4 text-primary" /> Curated styles: fades, crops, layers, bobs, kids' cuts</li>
            <li className="flex gap-3"><ShieldCheck className="size-4 text-primary" /> Photos are sent to fal.ai only when you generate; child photos require guardian consent</li>
          </ul>
          <Button asChild variant="gold" size="xl" className="mt-8"><Link to="/ai-preview"><Sparkles /> Try it now</Link></Button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal className="relative overflow-hidden rounded-[2rem] border border-primary/30 bg-plum p-8 md:p-14">
          <div className="absolute -right-20 -top-20 size-72 rounded-full bg-primary/10 blur-3xl" aria-hidden />
          <div className="relative grid items-center gap-10 md:grid-cols-2">
            <div>
              <p className="eyebrow">Loyalty programme</p>
              <h2 className="mt-3 text-4xl md:text-5xl">Teeru <em className="text-gold">Points</em></h2>
              <p className="mt-4 max-w-md text-muted-foreground">Earn points on every visit, climb from Silver to Gold to Black, and unlock treats at partner salons.</p>
              <Button asChild variant="gold" size="xl" className="mt-8"><Link to="/prive">Explore Points <ArrowRight /></Link></Button>
            </div>
            <PriveCardVisual />
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHead eyebrow="Kind words" title="Early impressions" />
          <DemoBadge>Sample testimonials</DemoBadge>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.08} className="surface p-7">
              <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, k) => <Star key={k} className="size-4 fill-primary text-primary" />)}</div>
              <p className="mt-5 font-display text-xl leading-snug">“{t.text}”</p>
              <p className="mt-5 text-sm text-muted-foreground">{t.name}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}

const JOURNEY = [
  { label: "Arrive", title: "Walk into your next look.", copy: "Find a salon that feels like you, close to home and ready when you are.", Icon: DoorOpen, image: images.salon1, accent: "Banjara Hills" },
  { label: "Preview", title: "See the style before the first snip.", copy: "Try a curated hairstyle on your own photo, then book with confidence.", Icon: Camera, image: images.woman, accent: "AI hairstyle preview" },
  { label: "Transform", title: "Take the chair. Leave feeling new.", copy: "Your barber or stylist has the brief, your slot is saved, and your next visit is already easier.", Icon: Scissors, image: images.man, accent: "Your appointment" },
] as const;

function SalonJourney() {
  const [step, setStep] = useState(0);
  const current = JOURNEY[step];
  return <section className="border-y border-border bg-espresso/70 py-20 md:py-28" aria-labelledby="journey-title">
    <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 md:px-8 lg:grid-cols-[.85fr_1.15fr]">
      <div><p className="eyebrow">The Teeru journey</p><h2 id="journey-title" className="mt-4 font-display text-4xl md:text-6xl">From first glance<br /><em className="text-gold">to fresh cut.</em></h2><p className="mt-5 max-w-md text-muted-foreground">A better salon visit, choreographed around you.</p><div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Teeru journey stages">{JOURNEY.map((item, index) => <button key={item.label} role="tab" aria-selected={step === index} onClick={() => setStep(index)} className="chip" data-active={step === index}>{String(index + 1).padStart(2, "0")} · {item.label}</button>)}</div><Button asChild variant="gold" size="xl" className="mt-9"><Link to="/login">Start your journey <ArrowRight /></Link></Button></div>
      <div className="relative min-h-[420px] overflow-hidden rounded-[2rem] border border-primary/30 bg-background shadow-gold md:min-h-[500px]">
          <img src={current.image} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/55 to-background/10" />
          <div className="absolute inset-x-6 bottom-6 md:inset-x-10 md:bottom-10"><div className="mb-5 flex items-center gap-3"><span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground"><current.Icon className="size-5" /></span><span className="eyebrow">{current.accent}</span></div><h3 className="font-display text-4xl md:text-5xl">{current.title}</h3><p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">{current.copy}</p><div className="mt-6 flex items-center gap-2 text-xs text-primary"><CheckCircle2 className="size-4" /> Teeru keeps the details moving</div></div>
        <div className="absolute right-6 top-6 rounded-full border border-border bg-background/70 px-3 py-1 text-xs text-muted-foreground">{String(step + 1).padStart(2, "0")} / {String(JOURNEY.length).padStart(2, "0")}</div>
      </div>
    </div>
  </section>;
}

export function PriveCardVisual({ name = "Your Name", tier = "Gold", points = 1940 }: { name?: string; tier?: string; points?: number }) {
  return (
    <motion.div whileHover={{ rotateX: 6, rotateY: -8 }} style={{ transformPerspective: 900 }} className="bg-gradient-gold relative mx-auto aspect-[1.6/1] w-full max-w-sm rounded-2xl p-6 text-primary-foreground shadow-gold">
      <div className="flex items-start justify-between">
        <span className="font-display text-2xl font-semibold tracking-[0.3em]">TEERU</span>
        <span className="text-xs font-bold uppercase tracking-[0.2em]">{tier}</span>
      </div>
      <p className="mt-1 font-display text-lg italic">Points</p>
      <div className="absolute inset-x-6 bottom-6 flex items-end justify-between">
        <div><p className="text-[0.65rem] uppercase tracking-widest opacity-70">Member</p><p className="font-semibold">{name}</p></div>
        <div className="text-right"><p className="text-[0.65rem] uppercase tracking-widest opacity-70">Points</p><p className="font-display text-2xl font-semibold">{points.toLocaleString("en-IN")}</p></div>
      </div>
    </motion.div>
  );
}
