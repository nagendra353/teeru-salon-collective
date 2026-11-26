import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldCheck, Upload } from "lucide-react";
import { DemoBadge } from "@/components/site/Reveal";
import { HAIRSTYLES, images, type StyleGroup } from "@/data/teeru";

export const Route = createFileRoute("/ai-preview")({
  head: () => ({ meta: [
    { title: "AI hairstyle preview for men, women & kids — TEERU" },
    { name: "description", content: "Upload a photo and preview curated hairstyles before you book. Demo preview." },
    { property: "og:title", content: "AI hairstyle preview — TEERU" },
    { property: "og:description", content: "Preview curated hairstyles for men, women and kids." },
  ] }),
  component: Preview,
});

// Hook for a future image-generation API: replace this to return a real generated image URL.
async function generatePreview(photo: string, _styleId: string): Promise<string> { return photo; }

function Preview() {
  const [group, setGroup] = useState<StyleGroup>("men");
  const [photo, setPhoto] = useState<string | null>(null);
  const [style, setStyle] = useState<string | null>(null);
  const [after, setAfter] = useState<string | null>(null);
  const [split, setSplit] = useState(50);
  const sample = { men: images.man, women: images.woman, kids: images.kid }[group];
  const src = photo ?? sample;
  const chosen = HAIRSTYLES[group].find((h) => h.id === style);

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
      <DemoBadge>Demo preview — not an AI-generated result</DemoBadge>
      <h1 className="mt-3 text-5xl">AI hairstyle preview</h1>
      <div role="tablist" className="mt-6 flex gap-2">{(["men", "women", "kids"] as const).map((g) => (
        <button key={g} role="tab" aria-selected={group === g} className="chip capitalize" data-active={group === g} onClick={() => { setGroup(g); setStyle(null); setAfter(null); }}>{g}</button>))}</div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-6">
          <label className="surface flex cursor-pointer flex-col items-center gap-2 p-6 text-center focus-within:ring-2 focus-within:ring-ring">
            <Upload className="size-6 text-primary" /><span>{photo ? "Change photo" : "Upload your photo"}</span>
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setPhoto(URL.createObjectURL(f)); setAfter(null); } }} />
            <span className="text-xs text-muted-foreground">Or try with the sample portrait</span>
          </label>
          <div className="grid gap-2 sm:grid-cols-2">{HAIRSTYLES[group].map((h) => (
            <button key={h.id} aria-pressed={style === h.id} onClick={async () => { setStyle(h.id); setAfter(await generatePreview(src, h.id)); }} className={`surface p-4 text-left ${style === h.id ? "border-primary" : ""}`}>
              <p className="font-medium">{h.name}</p><p className="text-xs text-muted-foreground">{h.note}</p></button>))}</div>
          <p className="flex gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0 text-primary" />Your photo is only used in this browser tab for the preview. It is never uploaded or stored.</p>
        </div>
        <div className="surface relative aspect-[3/4] overflow-hidden">
          <img src={src} alt="Before" className="absolute inset-0 size-full object-cover" />
          {after && chosen && (<>
            <img src={after} alt={`Demo preview: ${chosen.name}`} className="absolute inset-0 size-full object-cover" style={{ clipPath: `inset(0 0 0 ${split}%)`, filter: `sepia(.35) hue-rotate(${chosen.hue - 30}deg) saturate(1.3) contrast(1.08)` }} />
            <div className="absolute inset-y-0 w-px bg-primary" style={{ left: `${split}%` }} />
            <span className="absolute left-3 top-3 rounded-full bg-background/80 px-3 py-1 text-xs">Before</span>
            <span className="absolute right-3 top-3 rounded-full bg-background/80 px-3 py-1 text-xs">{chosen.name} · demo</span>
            <input aria-label="Before/after slider" type="range" min={0} max={100} value={split} onChange={(e) => setSplit(+e.target.value)} className="absolute inset-x-6 bottom-6 accent-primary" />
          </>)}
          {!after && <p className="absolute inset-x-0 bottom-0 bg-background/80 p-4 text-center text-sm">Pick a style to compare before and after</p>}
        </div>
      </div>
    </div>
  );
}
