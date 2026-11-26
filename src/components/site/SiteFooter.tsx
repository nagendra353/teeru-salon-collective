import { Link } from "@tanstack/react-router";
import { LOCALITIES } from "@/data/teeru";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-espresso">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-4 md:px-8">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">Hyderabad's salon discovery and booking companion. Your look. Your salon. Your time.</p>
          <p className="mt-6 max-w-sm text-xs text-muted-foreground/80">Prototype: all salons, reviews, prices and loyalty values shown are sample content. Bookings are stored only in your browser and are not sent to any salon.</p>
        </div>
        <div>
          <p className="eyebrow">Explore</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/salons" className="hover:text-primary">All salons</Link></li>
            <li><Link to="/ai-preview" className="hover:text-primary">AI hairstyle preview</Link></li>
            <li><Link to="/prive" className="hover:text-primary">Teeru Privé</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow">Localities</p>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm md:grid-cols-1">
            {LOCALITIES.slice(0, 6).map((l) => (
              <li key={l}><Link to="/salons" search={{ locality: l }} className="hover:text-primary">{l}</Link></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">© 2026 TEERU · Hyderabad</div>
    </footer>
  );
}
