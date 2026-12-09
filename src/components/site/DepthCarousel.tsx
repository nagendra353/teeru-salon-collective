import { useEffect, useState } from "react";

type Item = { image: string; alt: string; title?: string };

export function DepthCarousel({ items }: { items: Item[] }) {
  const [active, setActive] = useState(0);
  useEffect(() => { const id = window.setInterval(() => setActive(v => (v + 1) % items.length), 3600); return () => window.clearInterval(id); }, [items.length]);
  return <div className="relative mx-auto h-[500px] w-full max-w-5xl overflow-hidden rounded-[2rem] border border-[#b89561]/50 bg-[#05060a]">
    <div className="absolute left-8 top-7 z-10 font-display text-sm tracking-[0.3em] text-[#e6bd79]">TEERU · AI STYLE STUDIO</div>
    <div className="absolute right-8 top-7 z-10 text-[0.65rem] uppercase tracking-[0.25em] text-white/60">Explore your next look</div>
    <div className="absolute inset-0 [perspective:1400px]">
      {items.map((item, i) => {
        const d = (i - active + items.length) % items.length;
        const pos = d === 0 ? 0 : d <= 2 ? d : d - items.length;
        return <button key={item.alt} type="button" onClick={() => setActive(i)} aria-label={item.alt} className="absolute left-1/2 top-1/2 h-[380px] w-[270px] overflow-hidden rounded-[18px] border border-white/15 shadow-2xl transition-all duration-700" style={{ transform: `translate(calc(-50% + ${pos * 145}px), -45%) translateZ(${pos === 0 ? 120 : -Math.abs(pos) * 100}px) rotateY(${pos * -22}deg) scale(${pos === 0 ? 1 : 0.82})`, opacity: Math.abs(pos) > 2 ? 0 : pos === 0 ? 1 : 0.58, zIndex: 10 - Math.abs(pos) }}>
          <img src={item.image} alt={item.alt} className="size-full object-cover" />
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-5 pt-16 text-left text-white"><strong className="font-display text-2xl">{item.title ?? item.alt}</strong><span className="mt-1 block text-xs text-white/70">Preview before you book</span></span>
        </button>;
      })}
    </div>
    <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2">{items.map((item,i)=><button key={item.alt} onClick={()=>setActive(i)} aria-label={`Show ${item.alt}`} className={`h-1.5 rounded-full transition-all ${i===active?"w-8 bg-[#e6bd79]":"w-1.5 bg-white/40"}`} />)}</div>
  </div>;
}
