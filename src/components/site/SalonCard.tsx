import { Link } from "@tanstack/react-router";
import { Clock, MapPin, Star } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { formatINR, startingPrice, type Salon } from "@/data/teeru";

export function SalonCard({ salon }: { salon: Salon }) {
  return (
    <motion.article whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 260, damping: 22 }} className="surface group flex flex-col overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img src={salon.images[0]} alt={`${salon.name} interior (sample image)`} loading="lazy" width={1280} height={960} className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-card to-transparent" />
        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-background/80 px-2.5 py-1 text-xs backdrop-blur">
          <Star className="size-3.5 fill-primary text-primary" /> {salon.rating} <span className="text-muted-foreground">({salon.reviewCount})</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-2xl font-medium">{salon.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="size-3.5" /> {salon.locality}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {salon.tags.slice(0, 3).map((t) => <span key={t} className="rounded-full border border-border px-2 py-0.5 text-[0.7rem] text-muted-foreground">{t}</span>)}
        </div>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="flex items-center gap-1.5 text-muted-foreground"><Clock className="size-3.5" /> {salon.hours.label}</span>
          <span>from <span className="font-semibold text-primary">{formatINR(startingPrice(salon))}</span></span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2 pt-1">
          <Button asChild variant="line"><Link to="/salons/$salonId" params={{ salonId: salon.id }}>View details</Link></Button>
          <Button asChild variant="gold"><Link to="/book/$salonId" params={{ salonId: salon.id }} search={{ service: undefined }}>Book now</Link></Button>
        </div>
      </div>
    </motion.article>
  );
}
