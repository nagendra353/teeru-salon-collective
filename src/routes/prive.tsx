import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { DemoBadge } from "@/components/site/Reveal";
import { PriveCardVisual } from "./index";
import { DEMO_VISITS, REWARDS, TIERS } from "@/data/teeru";
import { customerSchema } from "@/lib/booking-schema";
import { getMember, saveMember, type PriveMember } from "@/lib/demo-store";

export const Route = createFileRoute("/prive")({
  head: () => ({ meta: [
    { title: "Teeru Points loyalty rewards — TEERU" },
    { name: "description", content: "Earn points on salon visits and climb Silver, Gold and Black tiers." },
    { property: "og:title", content: "Teeru Points — TEERU" },
    { property: "og:description", content: "Salon loyalty rewards in Hyderabad." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Prive,
});

function Prive() {
  const [m, setM] = useState<PriveMember | null>(null);
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [err, setErr] = useState("");
  useEffect(() => setM(getMember()), []);
  const pts = m?.points ?? 1940;
  const tierIdx = TIERS.reduce((a, t, i) => (pts >= t.min ? i : a), 0);
  const tier = TIERS[tierIdx]!; const next = TIERS[tierIdx + 1];
  const pct = next ? ((pts - tier.min) / (next.min - tier.min)) * 100 : 100;

  const join = (e: React.FormEvent) => { e.preventDefault(); const r = customerSchema.safeParse({ name, phone });
    if (!r.success) return setErr(r.error.issues[0]?.message ?? "Invalid");
    const nm = { name: name.trim(), phone: phone.trim(), points: 1940, joinedAt: new Date().toISOString(), redeemed: [] }; saveMember(nm); setM(nm); setErr(""); toast.success("Welcome to Teeru Points (demo)"); };
  const redeem = (id: string, cost: number, label: string) => { if (!m) { toast("Join Points first to redeem"); return; }
    if (m.points < cost) { toast.error("Not enough points yet"); return; }
    const nm = { ...m, points: m.points - cost, redeemed: [...m.redeemed, id] }; saveMember(nm); setM(nm); toast.success(`${label} reserved (demo — not yet fulfilled)`); };

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
      <DemoBadge>Demo values — rewards not yet fulfilled</DemoBadge>
      <h1 className="mt-3 text-5xl">Teeru <em className="text-gold">Points</em></h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div className="space-y-6">
          <PriveCardVisual name={m?.name ?? "Demo Member"} tier={tier.name} points={pts} />
          <div className="surface p-5"><div className="flex justify-between text-sm"><span>{tier.name}</span><span className="text-muted-foreground">{next ? `${next.min - pts} pts to ${next.name}` : "Top tier"}</span></div><Progress value={pct} className="mt-3" /></div>
          {!m && <form onSubmit={join} noValidate className="surface space-y-3 p-5"><p className="font-display text-2xl">Join Points</p>
            <Input placeholder="Name" aria-label="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input placeholder="Mobile" aria-label="Mobile" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            {err && <p className="text-sm text-destructive">{err}</p>}<Button variant="gold" type="submit" className="w-full">Join (demo)</Button></form>}
          <div className="surface p-5 text-sm"><p className="eyebrow">How points work</p><p className="mt-2 text-muted-foreground">Earn 1 point per ₹10 spent at partner salons. Gold earns 1.25×, Black 1.5×.</p></div>
        </div>
        <div className="space-y-8">
          <div className="grid gap-3 sm:grid-cols-3">{TIERS.map((t) => <div key={t.name} className={`surface p-4 ${t.name === tier.name ? "border-primary" : ""}`}><p className="font-display text-xl">{t.name}</p><p className="text-xs text-muted-foreground">{t.min}+ pts</p><ul className="mt-2 space-y-1 text-xs">{t.perks.map((p) => <li key={p}>· {p}</li>)}</ul></div>)}</div>
          <div><p className="eyebrow">Rewards</p><ul className="mt-3 space-y-2">{REWARDS.map((r) => (
            <li key={r.id} className="surface flex items-center justify-between p-4"><div><p>{r.name}</p><p className="text-xs text-muted-foreground">{r.cost} pts</p></div>
              <Button size="sm" variant="line" disabled={m?.redeemed.includes(r.id)} onClick={() => redeem(r.id, r.cost, r.name)}>{m?.redeemed.includes(r.id) ? "Reserved" : "Redeem"}</Button></li>))}</ul></div>
          <div><p className="eyebrow">Visit history (sample)</p><ul className="mt-3 divide-y divide-border">{DEMO_VISITS.map((v) => <li key={v.date} className="flex justify-between py-3 text-sm"><span>{v.salon}<span className="block text-xs text-muted-foreground">{v.service} · {v.date}</span></span><span className="text-primary">+{v.points}</span></li>)}</ul></div>
        </div>
      </div>
    </div>
  );
}
