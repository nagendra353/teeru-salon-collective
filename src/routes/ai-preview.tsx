import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { Loader2, ShieldCheck, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoBadge } from "@/components/site/Reveal";
import { HAIRSTYLES, images, type StyleGroup } from "@/data/teeru";
import { MEN_STYLE_CATEGORIES } from "@/data/mens-hairstyles";
import { ALLOWED_MIME, HAIR_COLORS, MAX_IMAGE_BYTES, STYLE_TO_TARGET, label } from "@/lib/hair-change";
import { generateHairPreview } from "@/lib/hair-change.functions";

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
  const gen = useServerFn(generateHairPreview);
  const [group, setGroup] = useState<StyleGroup>("men");
  const [photo, setPhoto] = useState<string | null>(null);
  const [style, setStyle] = useState<string | null>(null);
  const [menCategory, setMenCategory] = useState<string>("All styles");
  const [styleSearch, setStyleSearch] = useState("");
  const [color, setColor] = useState<string>("natural");
  const [after, setAfter] = useState<{ url: string; requestId: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [split, setSplit] = useState(50);
  const [saved, setSaved] = useState<SavedLook[]>([]);
  useEffect(() => { try { setSaved(JSON.parse(localStorage.getItem(SK) ?? "[]")); } catch { /* ignore */ } }, []);
  const persist = (v: SavedLook[]) => { setSaved(v); localStorage.setItem(SK, JSON.stringify(v)); };

  const sample = { men: images.man, women: images.woman, kids: images.kid }[group];
  const src = photo ?? sample;
  const chosen = HAIRSTYLES[group].find((h) => h.id === style);

  const onFile = async (f?: File) => {
    setErr(null); setAfter(null);
    if (!f) return;
    if (!(ALLOWED_MIME as readonly string[]).includes(f.type)) return setErr("Please upload a JPG, PNG or WebP photo.");
    if (f.size > MAX_IMAGE_BYTES) return setErr("Photo must be 6 MB or smaller.");
    setPhoto(await toDataUrl(f));
  };

  const run = async () => {
    if (!photo) return setErr("Upload your own photo to generate a preview.");
    if (!style) return setErr("Pick a style first.");
    setBusy(true); setErr(null); setAfter(null);
    try {
      const r = await gen({ data: { image: photo, target_hairstyle: STYLE_TO_TARGET[style], hair_color: color as (typeof HAIR_COLORS)[number] } });
      if (r.ok) setAfter({ url: r.url, requestId: r.requestId }); else setErr(r.error);
    } catch { setErr("Something went wrong. Please try again."); }
    finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
      <DemoBadge>AI Style Studio · pilot</DemoBadge>
      <h1 className="mt-3 text-5xl">AI hairstyle preview</h1>
      <div role="tablist" className="mt-6 flex gap-2">{(["men", "women", "kids"] as const).map((g) => (
        <button key={g} role="tab" aria-selected={group === g} className="chip capitalize" data-active={group === g} onClick={() => { setGroup(g); setStyle(null); setAfter(null); }}>{g}</button>))}</div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-6">
          <label className="surface flex cursor-pointer flex-col items-center gap-2 p-6 text-center focus-within:ring-2 focus-within:ring-ring">
            <Upload className="size-6 text-primary" /><span>{photo ? "Change photo" : "Upload your photo"}</span>
            <input type="file" accept={ALLOWED_MIME.join(",")} className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
            <span className="text-xs text-muted-foreground">JPG, PNG or WebP · up to 6 MB · clear, front-facing portrait</span>
          </label>
          {group === "men" && (
            <p className="text-xs leading-relaxed text-muted-foreground">
              Choose from 52 barber-style references. The AI uses the closest supported hair-shape preset, so the generated result may not reproduce every cut detail exactly.
            </p>
          )}
          {group === "men" && (
            <section aria-label="Men's hairstyle categories" className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {(["All styles", ...MEN_STYLE_CATEGORIES] as const).map((category) => (
                  <button key={category} type="button" aria-pressed={menCategory === category}
                    className="chip" data-active={menCategory === category}
                    onClick={() => { setMenCategory(category); setStyle(null); setAfter(null); }}>
                    {category}
                    <span className="ml-1 text-[10px] opacity-70">{category === "All styles" ? HAIRSTYLES.men.length : HAIRSTYLES.men.filter((h) => h.category === category).length}</span>
                  </button>
                ))}
              </div>
              <input type="search" value={styleSearch} onChange={(e) => setStyleSearch(e.target.value)}
                placeholder="Search men's hairstyles…" aria-label="Search men's hairstyles"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm" />
            </section>
          )}
          <div className="grid gap-2 sm:grid-cols-2">
            {HAIRSTYLES[group].filter((h) => group !== "men" || (menCategory === "All styles" || h.category === menCategory))
              .filter((h) => group !== "men" || h.name.toLowerCase().includes(styleSearch.toLowerCase()))
              .map((h) => (
                <button key={h.id} aria-pressed={style === h.id} onClick={() => { setStyle(h.id); setAfter(null); }}
                  className={`surface p-4 text-left transition-colors ${style === h.id ? "border-primary bg-primary/5" : "hover:border-primary/50"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium">{h.name}</p>
                    {style === h.id && <span className="text-xs text-primary">Selected</span>}
                  </div>
                  <p className="text-xs text-muted-foreground">{h.note}</p>
                  {group === "men" && h.category && <p className="mt-2 text-[10px] uppercase tracking-wider text-primary/80">{h.category}</p>}
                </button>
              ))}
          </div>
          {group === "men" && HAIRSTYLES.men.filter((h) => (menCategory === "All styles" || h.category === menCategory) && h.name.toLowerCase().includes(styleSearch.toLowerCase())).length === 0 && (
            <p className="rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">No men's hairstyles match that search.</p>
          )}
          <label className="block text-sm">Hair colour
            <select value={color} onChange={(e) => setColor(e.target.value)} className="mt-2 w-full rounded-xl border border-border bg-background p-3">
              {HAIR_COLORS.map((c) => <option key={c} value={c}>{label(c)}</option>)}</select></label>
          <Button variant="gold" size="xl" className="w-full" disabled={busy} onClick={run}>{busy ? <><Loader2 className="animate-spin" />Generating — this can take up to a minute</> : "Generate preview"}</Button>
          {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
          <p className="flex gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0 text-primary" />When you press Generate, your photo is sent securely to our image partner (fal.ai) only to create this preview. TEERU doesn't keep your photo; saved looks stay in this browser until you delete them.</p>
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
