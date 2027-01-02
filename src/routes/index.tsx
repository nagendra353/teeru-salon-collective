import { createFileRoute } from "@tanstack/react-router";
import { CustomerDiscoveryHome } from "@/components/customer-home/CustomerDiscoveryHome";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TEERU — Discover your next look" },
      { name: "description", content: "Discover salons, compare services, preview hairstyles and book your next appointment with Teeru." },
    ],
  }),
  component: CustomerDiscoveryHome,
});

export function PriveCardVisual({ name = "Your Name", tier = "Gold", points = 1940 }: { name?: string; tier?: string; points?: number }) {
  return <div className="bg-gradient-gold relative mx-auto aspect-[1.6/1] w-full max-w-sm rounded-2xl p-6 text-primary-foreground shadow-gold"><div className="flex items-start justify-between"><span className="font-display text-2xl font-semibold tracking-[0.3em]">TEERU</span><span className="text-xs font-bold uppercase tracking-[0.2em]">{tier}</span></div><p className="mt-1 font-display text-lg italic">Points</p><div className="absolute inset-x-6 bottom-6 flex items-end justify-between"><div><p className="text-[0.65rem] uppercase tracking-widest opacity-70">Member</p><p className="font-semibold">{name}</p></div><div className="text-right"><p className="text-[0.65rem] uppercase tracking-widest opacity-70">Points</p><p className="font-display text-2xl font-semibold">{points.toLocaleString("en-IN")}</p></div></div></div>;
}
