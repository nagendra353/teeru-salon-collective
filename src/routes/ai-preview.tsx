// Force fresh production bundle: corrected women Statement and Fashion mapping
// Production catalogue bundle refresh: 2026-12-05
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Loader2, ShieldCheck, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoBadge } from "@/components/site/Reveal";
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
  const submitAuth = async (e: FormEvent) => { e.preventDefault(); setAuthBusy(true); setErr(null); try { const response = await fetch("/api/teeru/auth/" + authMode, { method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify({email,password}) }); const data = await response.json() as {account?:typeof account;error?:string}; if (!response.ok) throw new Error(data.error ?? "Could not sign in."); setAccount(data.account ?? null); setPassword(""); } catch (e) { setErr(e instanceof Error ? e.message : "Could not sign in."); } finally { setAuthBusy(false); } };
  const logout = async () => { await fetch("/api/teeru/auth/logout",{method:"POST"}); setAccount(null); };
  const persist = (v: SavedLook[]) => { setSaved(v); localStorage.setItem(SK, JSON.stringify(v)); };
  const sample = { men: images.man, women: images.woman, kids: images.kid }[group];
  const src = photo ?? sample;
  const catalogue = { men: MEN_STYLE_CATALOGUE, women: WOMEN_STYLE_CATALOGUE, kids: KIDS_STYLE_CATALOGUE }[group];
  const statementFashionWomen = ["Undercut Bob","Wolf Cut","Razor Cut","Shaved Side","Asymmetrical Bob","Neon or Coloured Bob","Dramatic Layers","Micro Bangs"].map(name => ({ id:name.toLowerCase().replace(/[^a-z0-9]+/g,"-"), name, category:"Statement and Fashion", description:name+" style reference for Teeru salon discovery.", image:"https://raw.githubusercontent.com/nagendra353/teeru-salon-collective/main/public/images/teeru/women/statement-fashion/"+name.toLowerCase().replace(/[^a-z0-9]+/g,"-")+".png", imagePosition:"center center" }));
  const categories = [...new Set(catalogue.map(h => h.category))];
  const sourceCatalogue = group === "women" && category === "Statement and Fashion" ? statementFashionWomen : catalogue;
  const visibleStyles = sourceCatalogue.filter(h => (category === "All styles" || h.category === category) && h.name.toLowerCase().includes(styleSearch.toLowerCase()));
  const Catalogue = { men: MenStyleCatalogue, women: WomenStyleCatalogue, kids: KidsStyleCatalogue }[group];
  const photoAllowed = canHandlePhoto(group, guardianConsent);
  const chosen = HAIRSTYLES[group].find((h) => h.id === style);
  return <div className="mx-auto max-w-7xl px-5 py-12 md:px-8"><DemoBadge>AI Style Studio · pilot</DemoBadge><h1 className="mt-3 text-5xl">AI hairstyle preview</h1><div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.2fr]"><div className="space-y-6"><section aria-label="Hairstyle catalogue" className="space-y-4"><label className="block text-sm">Category<select aria-label="Hairstyle category" value={category} onChange={e => setCategory(e.target.value)} className="mt-2 w-full rounded-lg border border-border bg-background p-3">{["All styles", ...categories].map(c => <option key={c}>{c}</option>)}</select></label><input type="search" value={styleSearch} onChange={e => setStyleSearch(e.target.value)} placeholder="Search hairstyles…" aria-label="Search hairstyles" className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm" /><p className="text-xs text-muted-foreground">{visibleStyles.length} styles · AI previews use the closest supported hair shape, not an exact reproduction.</p><div className="catalogue-scroll max-h-[36rem] overflow-y-auto"><Catalogue styles={visibleStyles} selectedId={style} onSelect={h => { setStyle(h.id); setAfter(null); }} /></div></section></div></div></div>;
}
