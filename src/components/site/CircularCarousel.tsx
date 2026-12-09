import { useEffect, useState } from "react";

type CarouselItem = { src: string; alt: string; title: string; subtitle: string };

export function CircularCarousel({ items }: { items: CarouselItem[] }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setActive((v) => (v + 1) % items.length), 4200);
    return () => window.clearInterval(timer);
  }, [items.length]);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[2rem] border border-border bg-plum/40 p-5">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,166,92,0.16),transparent_58%)]" />
      <div className="relative h-[500px] w-full max-w-[560px] [perspective:1100px]">
        {items.map((item, index) => {
          const offset = (index - active + items.length) % items.length;
          const position = offset === 0 ? 0 : offset === 1 ? 1 : -1;
          return (
            <button
              key={item.title}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show ${item.title}`}
              className="absolute left-1/2 top-1/2 h-[420px] w-[300px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[1.5rem] border border-border bg-background text-left shadow-soft transition-all duration-700 ease-out"
              style={{
                transform: `translate(calc(-50% + ${position * 205}px), -50%) rotateY(${position * -14}deg) scale(${position === 0 ? 1 : 0.82})`,
                zIndex: position === 0 ? 3 : 2,
                opacity: position === 0 ? 1 : 0.62,
              }}
            >
              <img src={item.src} alt={item.alt} className="h-full w-full object-cover object-[center_20%]" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent px-4 pb-4 pt-14 text-white">
                <span className="block font-display text-xl">{item.title}</span>
                <span className="text-xs text-white/75">{item.subtitle}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2">
        {items.map((item, index) => (
          <button key={item.title} type="button" onClick={() => setActive(index)} aria-label={`Go to ${item.title}`} className={`h-1.5 rounded-full transition-all ${index === active ? "w-8 bg-primary" : "w-1.5 bg-muted-foreground/50"}`} />
        ))}
      </div>
    </div>
  );
}
