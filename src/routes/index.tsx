import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, CalendarCheck, Camera, CheckCircle2, Crown, DoorOpen, MapPin, Scissors, Search, ShieldCheck, Sparkles, Star, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { DemoBadge, Reveal, SectionHead } from "@/components/site/Reveal";
import { CircularCarousel } from "@/components/site/CircularCarousel";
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

function Hero() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -60]);
  const y2 = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -120]);
  const y3 = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -30]);
  const fade = (d: number) => ({ initial: reduce ? false : { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease: [0.22, 1, 0.36, 1] as const } });

  return (
    <section className="bg-hero relative overflow-hidden">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 md:px-8 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
        <div>
          <motion.p {...fade(0)} className="eyebrow">Hyderabad · Salon discovery & booking</motion.p>
          <motion.h1 {...fade(0.1)} className="mt-5 text-[3.2rem] font-medium leading-[0.95] sm:text-7xl lg:text-[5.6rem]">
            Your look.<br /><em className="text-gold not-italic font-display italic">Your salon.</em><br />Your time.
          </motion.h1>
          <motion.p {...fade(0.2)} className="mt-6 max-w-md text-lg text-muted-foreground">
            Compare salons near you, book in seconds, and see a new style on yourself before the first snip.
          </motion.p>
          <motion.div {...fade(0.3)} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="gold" size="xl"><Link to="/login">Get started <ArrowRight /></Link></Button>
            <Button asChild variant="line" size="xl"><Link to="/salons">Discover salons <MapPin /></Link></Button>
          </motion.div>
          <motion.div {...fade(0.4)} className="mt-10 flex flex-wrap gap-2">
            {LOCALITIES.slice(0, 5).map((l) => (
              <Link key={l} to="/salons" search={{ locality: l }} className="chip"><MapPin className="size-3" />{l}</Link>
            ))}
          </motion.div>
        </div>

        <div className="relative h-[460px] sm:h-[560px]">
          <CircularCarousel
            items={[
              { src: images.salon1, alt: "Warm, modern salon interior", title: "Maison Noir", subtitle: "Banjara Hills" },
              { src: images.woman, alt: "Salon styling portrait", title: "The Gentry", subtitle: "Kondapur" },
              { src: images.man, alt: "Fresh salon haircut", title: "Root & Ritual", subtitle: "Jubilee Hills" },
            ]}
          />
        </div>
      </div>
    </section>
  );
}

function Home() {
  return (
    <>
      <SalonJourney />
      <Hero />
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
            <div className="overflow-hidden rounded-3xl border border-border"><img src={images.man} alt="Sample: before — your photo" loading="lazy" width={896} height={1152} className="aspect-[3/4] w-full object-cover grayscale-[40%]" /></div>
            <div className="mt-10 overflow-hidden rounded-3xl border border-primary/40 shadow-gold"><img src={images.man} alt="Sample: after — styled preview" loading="lazy" width={896} height={1152} className="aspect-[3/4] w-full object-cover saturate-125" /></div>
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
  const reduce = useReducedMotion();
  useEffect(() => { if (reduce) return; const timer = window.setInterval(() => setStep((current) => (current + 1) % JOURNEY.length), 5200); return () => window.clearInterval(timer); }, [reduce]);
  const current = JOURNEY[step];
  return <section className="flex min-h-[calc(100svh-4rem)] items-center border-y border-border bg-espresso/70 py-10 md:py-14" aria-labelledby="journey-title">
    <div className="mx-auto grid w-full max-w-7xl items-center gap-8 px-5 md:px-8 lg:grid-cols-[.85fr_1.15fr]">
      <div><p className="eyebrow">The Teeru journey</p><h2 id="journey-title" className="mt-4 font-display text-4xl md:text-6xl">From first glance<br /><em className="text-gold">to fresh cut.</em></h2><p className="mt-5 max-w-md text-muted-foreground">A better salon visit, choreographed around you.</p><div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Teeru journey stages">{JOURNEY.map((item, index) => <button key={item.label} role="tab" aria-selected={step === index} onClick={() => setStep(index)} className="chip" data-active={step === index}>{String(index + 1).padStart(2, "0")} · {item.label}</button>)}</div><Button asChild variant="gold" size="xl" className="mt-9"><Link to="/login">Start your journey <ArrowRight /></Link></Button></div>
      <div className="relative min-h-[520px] overflow-hidden rounded-[2rem] border border-primary/30 bg-background shadow-gold md:min-h-[calc(100svh-9rem)]">
        <AnimatePresence mode="wait"><motion.div key={step} initial={reduce ? false : { opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -40 }} transition={{ duration: .65, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0">
          <img src={current.image} alt="" className="absolute inset-0 size-full object-cover opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/55 to-background/10" />
          <div className="absolute inset-x-6 bottom-6 md:inset-x-10 md:bottom-10"><div className="mb-5 flex items-center gap-3"><span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground"><current.Icon className="size-5" /></span><span className="eyebrow">{current.accent}</span></div><h3 className="font-display text-4xl md:text-5xl">{current.title}</h3><p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">{current.copy}</p><div className="mt-6 flex items-center gap-2 text-xs text-primary"><CheckCircle2 className="size-4" /> Teeru keeps the details moving</div></div>
        </motion.div></AnimatePresence>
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
