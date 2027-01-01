import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DemoBadge } from "@/components/site/Reveal";
import { formatINR, getSalon, slotsFor, images, type Salon } from "@/data/teeru";
import { customerSchema, pointsFor } from "@/lib/booking-schema";
import { makeRef, saveBooking, type DemoBooking } from "@/lib/demo-store";
import { clientApiOrigin } from "@/lib/client-api";

export const Route = createFileRoute("/book/$salonId")({
  validateSearch: (s: Record<string, unknown>): { service?: string | undefined } => ({ service: typeof s["service"] === "string" ? s["service"] : undefined }),
  loader: async ({ params }) => { const sample = getSalon(params.salonId); if (sample) return sample; const origin = typeof window !== "undefined" ? window.location.origin : "https://teeru-salon-collective.gullapudinagendra.workers.dev"; const response = await fetch(origin + "/api/teeru/salons"); if (!response.ok) return null; const data = await response.json() as { salons?: any[] }; const live = (data.salons ?? []).find((item) => item.id === params.salonId); if (!live || !live.branch_id) return null; const open = (live.hours ?? []).find((h: any) => h.is_open && h.opens_at && h.closes_at); const services = (live.services ?? []).filter((s: any) => typeof s.id === "string" && s.id && typeof s.name === "string"); return { id: live.id, name: live.name, locality: live.city ?? "Hyderabad", address: live.address ?? "", audiences: ["unisex"], rating: 0, reviewCount: 0, hours: open ? { open: open.opens_at, close: open.closes_at, label: open.opens_at + "-" + open.closes_at } : null, tags: ["Approved salon"], images: [images.salon2], blurb: "Live approved salon listing.", services: services.map((s: any) => ({ id: s.id, name: s.name, category: "Haircut", durationMin: Number(s.duration_minutes ?? 30), price: Math.round(Number(s.price_minor ?? 0) / 100) })), stylists: [], reviews: [], liveBranchId: live.branch_id, bookingUnavailable: !open || services.length === 0 } as Salon & { liveBranchId: string; bookingUnavailable: boolean }; },
  head: ({ loaderData }) => ({ meta: [
    { title: `Book ${loaderData?.name ?? "a salon"} - TEERU` },
    { name: "description", content: "Choose a service, stylist, date and time slot." },
    { property: "og:title", content: `Book ${loaderData?.name ?? "a salon"} - TEERU` },
    { property: "og:description", content: "Demo booking flow." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Book,
});

type Errs = { svc?: string; time?: string; name?: string; phone?: string };
type Member = { name: string; phone: string };
const days = () => Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d; });

function Book() {
  const salon = Route.useLoaderData();
  const { service } = Route.useSearch();
  const safeSalon = salon ?? ({ id: "", name: "Salon", locality: "", address: "", audiences: [], rating: 0, reviewCount: 0, hours: null, tags: [], images: [], blurb: "", services: [], stylists: [], reviews: [] } as Salon);
  const [svc, setSvc] = useState(service ?? "");
  const [sty, setSty] = useState<string | null>(null);
  const [date, setDate] = useState(() => days()[0]!.toISOString().slice(0, 10));
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [errs, setErrs] = useState<Errs>({});
  const [done, setDone] = useState<DemoBooking | null>(null);
  const slots = useMemo(() => salon?.hours ? slotsFor(safeSalon, date, sty) : [], [salon, safeSalon, date, sty]);
  const chosen = safeSalon.services.find((x) => x.id === svc);
  useEffect(() => {
    fetch(clientApiOrigin() + "/api/teeru/account", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { const account = data?.account ?? data?.user; if (account) { setName(account.full_name ?? account.fullName ?? ""); setPhone(account.phone ?? ""); } })
      .catch(() => undefined);
  }, []);

  if (!salon || !salon.hours || !Array.isArray(salon.services) || salon.services.length === 0 || ("bookingUnavailable" in salon && salon.bookingUnavailable)) return <div className="mx-auto max-w-3xl px-5 py-16"><div className="surface p-8 text-center"><h1 className="text-3xl">Booking unavailable</h1><p className="mt-2 text-muted-foreground">This salon has not published complete opening hours and services yet. Please return to the salon page and try again.</p><Button asChild variant="gold" className="mt-6"><Link to="/salons">Back to salons</Link></Button></div></div>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Errs = {};
    if (!chosen) er.svc = "Choose a service";
    if (!time) er.time = "Choose a time slot";
    const r = customerSchema.safeParse({ name, phone });
    if (!r.success) for (const i of r.error.issues) (er as Record<string, string>)[String(i.path[0])] = i.message;
    setErrs(er);
    if (Object.keys(er).length || !chosen) return;
    if ("liveBranchId" in salon) { const response = await fetch(clientApiOrigin() + "/api/teeru/bookings", { method: "POST", credentials: "include", headers: { "content-type": "application/json", "x-idempotency-key": crypto.randomUUID() }, body: JSON.stringify({ branchId: salon.liveBranchId, serviceId: chosen.id, stylistId: sty, bookingDate: date, bookingTime: time, members }) }); const payload = await response.json(); if (response.status === 401) { window.location.href = "/customer/login?returnTo=" + encodeURIComponent(window.location.pathname + window.location.search); return; } if (!response.ok) { setErrs({ time: payload.error ?? "Could not create booking request." }); return; } setDone({ ref: payload.booking?.reference ?? "PENDING", salonId: salon.id, salonName: salon.name, serviceName: chosen.name, price: chosen.price * (members.length + 1), stylist: safeSalon.stylists.find((s) => s.id === sty)?.name ?? "Any available", date, time, name: name.trim(), phone: phone.trim(), createdAt: new Date().toISOString() }); return; }
    const b: DemoBooking = { ref: makeRef(), salonId: salon.id, salonName: salon.name, serviceName: chosen.name, price: chosen.price,
      stylist: salon.stylists.find((s) => s.id === sty)?.name ?? "Any available", date, time, name: name.trim(), phone: phone.trim(), createdAt: new Date().toISOString() };
    saveBooking(b); setDone(b);
  };

  if (done) return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <div className="surface p-8 text-center">
        <CheckCircle2 className="mx-auto size-12 text-primary" />
        <h1 className="mt-4 text-4xl">Booking request saved</h1>
        <p className="mt-2 text-sm text-muted-foreground">Reference <span className="font-semibold text-primary">{done.ref}</span></p>
        <dl className="mt-6 space-y-2 text-left text-sm">
          {[["Salon", done.salonName], ["Service", `${done.serviceName} ? ${formatINR(done.price)}`], ["Stylist", done.stylist], ["When", `${done.date} at ${done.time}`], ["Name", done.name], ["Phone", done.phone], ["Priv? points (demo)", `+${pointsFor(done.price)}`]].map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-border pb-2"><dt className="text-muted-foreground">{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <p className="mt-6 rounded-xl bg-accent/10 p-3 text-xs text-accent">{("liveBranchId" in salon) ? "Your request was sent to the salon and is pending confirmation." : "Demo only: this booking is saved in your browser and has not been sent to the salon."}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3"><Button asChild variant="line"><Link to="/salons">More salons</Link></Button><Button asChild variant="line"><Link to="/profile" hash="bookings">View my bookings</Link></Button><Button asChild variant="gold"><Link to="/prive">View Priv?</Link></Button></div>
      </div>
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-3xl space-y-8 px-5 py-12">
      <div><DemoBadge>{("liveBranchId" in salon) ? "Live booking" : "Demo booking"}</DemoBadge><h1 className="mt-3 text-5xl">Book {salon.name}</h1><p className="text-muted-foreground">{salon.locality} ? {salon.hours.label}</p></div>
      <fieldset><legend className="eyebrow">1 ? Service</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">{salon.services.map((x) => (
          <button type="button" key={x.id} aria-pressed={svc === x.id} onClick={() => setSvc(x.id)} className={`surface p-4 text-left ${svc === x.id ? "border-primary" : ""}`}>
            <p className="font-medium">{x.name}</p><p className="text-xs text-muted-foreground">{x.durationMin} min ? {formatINR(x.price)}</p></button>))}</div>
        {errs.svc && <p className="mt-2 text-sm text-destructive">{errs.svc}</p>}</fieldset>
      <fieldset><legend className="eyebrow">2 ? Stylist (optional)</legend>
        <div className="mt-3 flex flex-wrap gap-2"><button type="button" className="chip" data-active={!sty} onClick={() => { setSty(null); setTime(""); }}>Any available</button>
          {salon.stylists.map((s) => <button type="button" key={s.id} className="chip" data-active={sty === s.id} onClick={() => { setSty(s.id); setTime(""); }}>{s.name}</button>)}</div></fieldset>
      <fieldset><legend className="eyebrow">3 ? Date & time</legend>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">{days().map((d) => { const iso = d.toISOString().slice(0, 10); return (
          <button type="button" key={iso} className="chip shrink-0" data-active={date === iso} onClick={() => { setDate(iso); setTime(""); }}>{d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</button>); })}</div>
        <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">{slots.map((s) => (
          <button type="button" key={s.time} disabled={!s.available} className="chip justify-center disabled:opacity-30 disabled:line-through" data-active={time === s.time} onClick={() => setTime(s.time)}>{s.time}</button>))}</div>
        {errs.time && <p className="mt-2 text-sm text-destructive">{errs.time}</p>}</fieldset>
      <fieldset className="grid gap-4 sm:grid-cols-2"><legend className="eyebrow mb-3">4 ? Your details</legend>
        <label className="text-sm">Name<Input className="mt-2" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errs.name} />{errs.name && <span className="text-destructive">{errs.name}</span>}</label>
        <label className="text-sm">Mobile<Input className="mt-2" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={!!errs.phone} />{errs.phone && <span className="text-destructive">{errs.phone}</span>}</label></fieldset>
      <Button type="submit" variant="gold" size="xl" className="w-full">Confirm booking{chosen ? ` ? ${formatINR(chosen.price)}` : ""}</Button>
      <section className="surface space-y-3 p-4"><div className="flex items-center justify-between"><div><p className="font-medium">Booking members</p><p className="text-xs text-muted-foreground">This salon has 2 chairs. Chairs are assigned automatically.</p></div><Button type="button" variant="line" onClick={() => setMembers((current) => current.length < 1 ? [{ name: "", phone: "" }] : current)}>+ Add member</Button></div>{members.map((member, index) => <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]"><Input placeholder="Member name" value={member.name} onChange={(e) => setMembers((current) => current.map((m, i) => i === index ? { ...m, name: e.target.value } : m))} /><Input placeholder="Mobile (optional)" inputMode="tel" value={member.phone} onChange={(e) => setMembers((current) => current.map((m, i) => i === index ? { ...m, phone: e.target.value } : m))} /><Button type="button" variant="ghost" onClick={() => setMembers((current) => current.filter((_, i) => i !== index))}>Remove</Button></div>)}</section>
    </form>
  );
}


