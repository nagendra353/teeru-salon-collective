// Final catalogue mapping guard: 2026-12-06
// Route bundle refresh: Statement and Fashion must render only the requested women styles
// Remove legacy Low Bun and Wolf Cut entries from the live catalogue
// Force fresh production bundle: corrected women Statement and Fashion mapping
// Production catalogue bundle refresh: 2026-12-05
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Loader2, ShieldCheck, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoBadge } from "@/components/site/Reveal";
import { DepthCarousel } from "@/components/site/DepthCarousel";
import { HAIRSTYLES, images, type StyleGroup } from "@/data/teeru";
import { MEN_STYLE_CATALOGUE } from "@/data/mens-hairstyles";
import { WOMEN_STYLE_CATALOGUE } from "@/data/womens-hairstyles";
import { KIDS_STYLE_CATALOGUE } from "@/data/kids-hairstyles";
import { MenStyleCatalogue } from "@/components/MenStyleCatalogue";
import { WomenStyleCatalogue } from "@/components/WomenStyleCatalogue";
import { KidsStyleCatalogue } from "@/components/KidsStyleCatalogue";
import { canHandlePhoto, catalogueTarget } from "@/lib/catalogue-preview";
import { ALLOWED_MIME, HAIR_COLORS, MAX_IMAGE_BYTES, label } from "@/lib/hair-change";

export const Route = createFileRoute("/ai-preview")({
  head: () => ({ meta: [
    { title: "AI hairstyle preview for men, women & kids — TEERU" },
    { name: "description", content: "Upload a photo and preview curated hairstyles and colours before you book." },
    { property: "og:title", content: "AI hairstyle preview — TEERU" },
    { property: "og:description", content: "Preview curated hairstyles for men, women and kids." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Preview,
});

interface SavedLook { url: string; style: string; color: string; requestId: string; at: string }
const SK = "teeru.saved-looks";

const toDataUrl = (f: File) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(f); });

function Preview() {
  const [group, setGroup] = useState<StyleGroup>("men");
  const [account, setAccount] = useState<{id:string;email:string;credits:number}|null>(null);
  const [authMode, setAuthMode] = useState<"signup"|"login">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [packs, setPacks] = useState<{id:string;name:string;credits:number;amountPaise:number}[]>([]);
  const [billingEnabled, setBillingEnabled] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [style, setStyle] = useState<string | null>(null);
  const [category, setCategory] = useState<string>("All styles");
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [styleSearch, setStyleSearch] = useState("");
  const [color, setColor] = useState<string>("natural");
  const [after, setAfter] = useState<{ url: string; requestId: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [split, setSplit] = useState(50);
  const [saved, setSaved] = useState<SavedLook[]>([]);
  useEffect(() => {
    try { setSaved(JSON.parse(localStorage.getItem(SK) ?? "[]")); } catch { /* ignore */ }
    void fetch("/api/teeru/account").then(r => r.json()).then((d: {account?: typeof account}) => setAccount(d.account ?? null)).catch(() => undefined);
    void fetch("/api/teeru/billing/packs").then(r => r.json()).then((d: {packs?: typeof packs;enabled?:boolean}) => { setPacks(d.packs ?? []); setBillingEnabled(Boolean(d.enabled)); }).catch(() => undefined);
  }, []);
  const submitAuth = async (e: FormEvent) => {
    e.preventDefault(); setAuthBusy(true); setErr(null);
    try {
      const response = await fetch("/api/teeru/auth/" + authMode, { method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify({email,password}) });
      const data = await response.json() as {account?:typeof account;error?:string};
      if (!response.ok) throw new Error(data.error ?? "Could not sign in.");
      setAccount(data.account ?? null); setPassword("");
    } catch (e) { setErr(e instanceof Error ? e.message : "Could not sign in."); }
    finally { setAuthBusy(false); }
  };
  const logout = async () => { await fetch("/api/teeru/auth/logout",{method:"POST"}); setAccount(null); };
  const buyPack = async (packId:string) => {
    setErr(null);
    try {
      const response = await fetch("/api/teeru/billing/order",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({packId})});
      const order = await response.json() as {orderId?:string;keyId?:string;amount?:number;currency?:string;name?:string;description?:string;error?:string};
      if (!response.ok || !order.orderId || !order.keyId) throw new Error(order.error ?? "Could not start checkout.");
      const win = window as typeof window & { Razorpay?: new (o:Record<string,unknown>)=>{open:()=>void} };
      if (!win.Razorpay) await new Promise<void>((resolve,reject) => { const s=document.createElement("script");s.src="https://checkout.razorpay.com/v1/checkout.js";s.onload=()=>resolve();s.onerror=()=>reject(new Error("Payment window did not load."));document.body.append(s); });
      const Razorpay = win.Razorpay!;
      new Razorpay({key:order.keyId,amount:order.amount,currency:order.currency,name:"TEERU",description:order.description,order_id:order.orderId,handler:async (p: {razorpay_order_id:string;razorpay_payment_id:string;razorpay_signature:string}) => {
        const done=await fetch("/api/teeru/billing/confirm",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({orderId:p.razorpay_order_id,paymentId:p.razorpay_payment_id,signature:p.razorpay_signature})});
        const result=await done.json() as {account?:typeof account;error?:string};
        if (!done.ok) { setErr(result.error ?? "Payment confirmation is pending."); return; }
        setAccount(result.account ?? null);
      }}).open();
    } catch(e) { setErr(e instanceof Error ? e.message : "Checkout unavailable."); }
  };
  const persist = (v: SavedLook[]) => { setSaved(v); localStorage.setItem(SK, JSON.stringify(v)); };

  const sample = { men: images.man, women: images.woman, kids: images.kid }[group];
  const src = photo ?? sample;
  const catalogue = { men: MEN_STYLE_CATALOGUE, women: WOMEN_STYLE_CATALOGUE, kids: KIDS_STYLE_CATALOGUE }[group];
  const statementFashionWomen = ["Undercut Bob","Wolf Cut","Razor Cut","Shaved Side","Asymmetrical Bob","Neon or Coloured Bob","Dramatic Layers","Micro Bangs"].map(name => ({ id:name.toLowerCase().replace(/[^a-z0-9]+/g,"-"), name, category:"Statement and Fashion", description:name+" style reference for Teeru salon discovery.", image:"https://raw.githubusercontent.com/nagendra353/teeru-salon-collective/main/public/images/teeru/women/statement-fashion/"+name.toLowerCase().replace(/[^a-z0-9]+/g,"-")+".png", imagePosition:"center center" }));
  const categories = [...new Set(catalogue.map(h => h.category))];
  const isStatementFashionWomen = category.toLowerCase().includes("statement");
  const sourceCatalogue = isStatementFashionWomen ? statementFashionWomen : catalogue;
  const visibleStyles = sourceCatalogue.filter(h => h.name !== "Low Bun" && h.name !== "Wolf Cut" && (category === "All styles" || h.category === category) && h.name.toLowerCase().includes(styleSearch.toLowerCase()));
  const Catalogue = { men: MenStyleCatalogue, women: WomenStyleCatalogue, kids: KidsStyleCatalogue }[group];
  const photoAllowed = canHandlePhoto(group, guardianConsent);
  const chosen = HAIRSTYLES[group].find((h) => h.id === style);

  const onFile = async (f?: File) => {
    setErr(null); setAfter(null);
    if (!photoAllowed) return setErr("Parent or guardian consent is required before uploading a child’s photo.");
    if (!f) return;
    if (!(ALLOWED_MIME as readonly string[]).includes(f.type)) return setErr("Please upload a JPG, PNG or WebP photo.");
    if (f.size > MAX_IMAGE_BYTES) return setErr("Photo must be 6 MB or smaller.");
    setPhoto(await toDataUrl(f));
  };

  const run = async () => {
    if (!photoAllowed) return setErr("Parent or guardian consent is required before generating a child’s preview.");
    if (!photo) return setErr("Upload your own photo to generate a preview.");
    if (!style) return setErr("Pick a style first.");
    setBusy(true); setErr(null); setAfter(null);
    try {
      const r = await fetch("/api/teeru/preview",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({image:photo,target_hairstyle:catalogueTarget(chosen?.name ?? ""),hair_color:color,audience:group,guardianConsent})});
      const result = await r.json() as {url?:string;requestId?:string;account?:typeof account;error?:string};
      if (!r.ok || !result.url || !result.requestId) throw new Error(result.error ?? "Could not create preview.");
      setAfter({url:result.url,requestId:result.requestId}); setAccount(result.account ?? null);
    } catch { setErr("Something went wrong. Please try again."); }
    finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
      <DemoBadge>AI Style Studio · pilot</DemoBadge>
      <h1 className="mt-3 text-5xl">AI hairstyle preview</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">Explore dimensional style references, then upload your photo to preview the look on yourself.</p>
      <div className="mt-8"><DepthCarousel items={[{ image: images.man, alt: "Modern fade", title: "Modern fade" }, { image: images.woman, alt: "Soft layers", title: "Soft layers" }, { image: images.kid, alt: "Playful kids cut", title: "Playful kids cut" }, { image: images.salon1, alt: "Salon finish", title: "Salon finish" }]} /></div>
      <div role="tablist" className="mt-6 flex gap-2">{(["men", "women", "kids"] as const).map((g) => (
        <Button variant="ghost" key={g} role="tab" aria-selected={group === g} className="chip capitalize" data-active={group === g} disabled={busy} onClick={() => { setGroup(g); setStyle(null); setAfter(null); setPhoto(null); setGuardianConsent(false); setCategory("All styles"); setStyleSearch(""); setErr(null); }}>{g}</Button>))}</div>
      <section className="surface mt-6 p-5" aria-label="Teeru account">
        {account ? <div className="flex flex-wrap items-center justify-between gap-3"><p><strong>{account.email}</strong> · {account.credits} preview credit{account.credits===1?"":"s"}</p><button className="text-sm underline" onClick={logout}>Sign out</button></div> :
          <form onSubmit={submitAuth} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <label className="sr-only" htmlFor="teeru-email">Email</label><input id="teeru-email" type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address" className="rounded-lg border border-border bg-background p-3 text-sm"/>
            <label className="sr-only" htmlFor="teeru-password">Password</label><input id="teeru-password" type="password" required minLength={12} autoComplete={authMode==="signup"?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password (12+ characters)" className="rounded-lg border border-border bg-background p-3 text-sm"/>
            <Button variant="gold" type="submit" disabled={authBusy}>{authBusy?"Please wait…":authMode==="signup"?"Create account":"Sign in"}</Button>
            <button type="button" className="text-left text-xs underline sm:col-span-3" onClick={()=>setAuthMode(authMode==="signup"?"login":"signup")}>{authMode==="signup"?"Already have an account? Sign in":"New to TEERU? Create an account"}</button>
          </form>}
        {!account && authMode==="signup" && <p className="mt-3 text-xs text-muted-foreground">New accounts receive 1 preview credit. Email verification and password recovery are not enabled in this pilot; use an email and password you can safely remember.</p>}
        {account && billingEnabled && <div className="mt-4 flex flex-wrap gap-2">{packs.map(p=><Button key={p.id} variant="line" onClick={()=>void buyPack(p.id)}>Buy {p.credits} credits · ₹{(p.amountPaise/100).toFixed(0)}</Button>)}</div>}
      </section>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-6">
          {group === "kids" && <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={guardianConsent} disabled={busy} onChange={e => { setGuardianConsent(e.target.checked); setPhoto(null); setAfter(null); setErr(null); }} className="mt-1 accent-primary" />I am the child’s parent or guardian and consent to uploading their photo and sending it to fal.ai for this preview.</label>}
          <label className="surface flex cursor-pointer flex-col items-center gap-2 p-6 text-center focus-within:ring-2 focus-within:ring-ring">
            <Upload className="size-6 text-primary" /><span>{photo ? "Change photo" : "Upload your photo"}</span>
            <input type="file" disabled={!photoAllowed || busy} accept={ALLOWED_MIME.join(",")} className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
            <span className="text-xs text-muted-foreground">JPG, PNG or WebP · up to 6 MB · clear, front-facing portrait</span>
          </label>
          <section aria-label="Hairstyle catalogue" className="space-y-4">
            <label className="block text-sm">Category
              <select aria-label="Hairstyle category" value={category} onChange={e => setCategory(e.target.value)} className="mt-2 w-full rounded-lg border border-border bg-background p-3">
                {["All styles", ...categories].map(c => <option key={c}>{c}</option>)}
              </select>
            </label>
            <input type="search" value={styleSearch} onChange={e => setStyleSearch(e.target.value)} placeholder="Search hairstyles…" aria-label="Search hairstyles" className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm" />
            <p className="text-xs text-muted-foreground">{visibleStyles.length} styles · AI previews use the closest supported hair shape, not an exact reproduction.</p>
            <div className="catalogue-scroll max-h-[36rem] overflow-y-auto"><Catalogue styles={visibleStyles} selectedId={style} onSelect={h => { setStyle(h.id); setAfter(null); }} /></div>
            {visibleStyles.length === 0 && <p className="text-sm text-muted-foreground">No hairstyles match that search.</p>}
          </section>
          <label className="block text-sm">Hair colour
            <select value={color} onChange={(e) => setColor(e.target.value)} className="mt-2 w-full rounded-xl border border-border bg-background p-3">
              {HAIR_COLORS.map((c) => <option key={c} value={c}>{label(c)}</option>)}</select></label>
          <Button variant="gold" size="xl" className="w-full" disabled={busy || !photoAllowed || !account || account.credits<1} onClick={run}>{busy ? <><Loader2 className="animate-spin" />Generating — this can take up to a minute</> : !account ? "Create account to continue" : account.credits<1 ? "No preview credits left" : "Generate preview"}</Button>
          {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
          <p className="flex gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0 text-primary" />Your photo is sent securely to our image partner (fal.ai) only to create this preview. The photo and result are hosted by fal.ai under its retention policy. Saved looks stay in this browser until you delete them.</p>
        </div>
        <div>
          <div className="surface relative aspect-[3/4] overflow-hidden">
            <img src={src} alt="Before" className="absolute inset-0 size-full object-cover" />
            {after && chosen && (<>
              <img src={after.url} alt={`Preview: ${chosen.name}`} className="absolute inset-0 size-full object-cover" style={{ clipPath: `inset(0 0 0 ${split}%)` }} />
              <div className="absolute inset-y-0 w-px bg-primary" style={{ left: `${split}%` }} />
              <span className="absolute left-3 top-3 rounded-full bg-background/80 px-3 py-1 text-xs">Before</span>
              <span className="absolute right-3 top-3 rounded-full bg-background/80 px-3 py-1 text-xs">{chosen.name} · {label(color)}</span>
              <input aria-label="Before/after slider" type="range" min={0} max={100} value={split} onChange={(e) => setSplit(+e.target.value)} className="absolute inset-x-6 bottom-6 accent-primary" />
            </>)}
            {busy && <div className="absolute inset-0 grid place-items-center bg-background/60"><Loader2 className="size-10 animate-spin text-primary" /></div>}
            {!after && !busy && <p className="absolute inset-x-0 bottom-0 bg-background/80 p-4 text-center text-sm">Upload a photo, pick a style and colour, then generate</p>}
          </div>
          {after && chosen && <div className="mt-4 flex gap-3">
            <Button variant="line" onClick={() => persist([{ url: after.url, style: chosen.name, color, requestId: after.requestId, at: new Date().toISOString() }, ...saved])}>Save look</Button>
            <Button asChild variant="gold"><Link to="/salons">Book this look</Link></Button></div>}
        </div>
      </div>
      {saved.length > 0 && <section className="mt-12"><h2 className="text-3xl">Saved looks</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">{saved.map((s) => (
          <figure key={s.requestId + s.at} className="surface overflow-hidden">
            <img src={s.url} alt={s.style} className="aspect-[3/4] w-full object-cover" />
            <figcaption className="flex items-center justify-between p-3 text-xs">{s.style} · {label(s.color)}
              <button aria-label="Delete look" onClick={() => persist(saved.filter((x) => x !== s))}><Trash2 className="size-4" /></button></figcaption></figure>))}</div></section>}
    </div>
  );
}
