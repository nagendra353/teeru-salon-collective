import { Link, useLocation } from "@tanstack/react-router";
import { Menu, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/salons", label: "Discover salons" },
  { to: "/ai-preview", label: "AI hairstyle" },
  { to: "/prive", label: "Teeru Points" },
  { to: "/refer", label: "Refer & earn" },
  { to: "/profile", label: "My Profile" },
  { to: "/login", label: "Get started" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const [role, setRole] = useState<string | null>(null);
  useEffect(() => { fetch("https://teeru-auth-api.gullapudinagendra.workers.dev/api/teeru/account", { credentials: "include" }).then(r => r.ok ? r.json() : null).then((d) => setRole(d?.account?.role ?? null)).catch(() => setRole(null)); }, []);
  const adminNav = [{ to: "/", label: "Home" }, { to: "/admin/dashboard", label: "Dashboard" }, { to: "/admin/operations", label: "Admin operations" }, { to: "/admin/salons", label: "Salon approvals" }, { to: "/admin/customers", label: "Accounts" }, { to: "/admin/profile", label: "My Profile" }] as const;
  const ownerNav = [{ to: "/owner/dashboard", label: "Workspace" }, { to: "/owner/onboarding", label: "Salon profile" }, { to: "/owner/pending", label: "Approval status" }, { to: "/owner/dashboard", label: "Bookings" }, { to: "/owner/onboarding", label: "Services & staff" }] as const;
  const landingNav = [{ to: "/", label: "Home" }, { to: "/customer/login", label: "Customer login / sign up" }, { to: "/owner/login", label: "Salon owner login / sign up" }] as const;
  const isLanding = location.pathname === "/";
  const isOwner = role === "salon_owner" || location.pathname.startsWith("/owner");\n  const nav = isLanding ? landingNav : role === "admin" || location.pathname.startsWith("/admin") ? adminNav : isOwner ? ownerNav : NAV;
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <Logo />
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {nav.map((n) => <Link key={n.to} to={n.to} className="text-sm text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-sm text-primary" }}>{n.label}</Link>)}
        </nav>
        {!isLanding && !isOwner && <div className="hidden md:block"><Button asChild variant="gold"><Link to="/salons">Book now</Link></Button></div>}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild><button className="rounded-full border border-border p-2.5 md:hidden" aria-label="Open menu"><Menu className="size-5" /></button></SheetTrigger>
          <SheetContent side="right" className="border-border bg-background">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <div className="mt-10 flex flex-col gap-6 px-2">
              {nav.map((n) => <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="font-display text-3xl">{n.label}</Link>)}
              <div className="hairline my-2" />
              <Button asChild variant="gold" size="xl"><Link to="/salons" onClick={() => setOpen(false)}>Book an appointment</Link></Button>
              <Button asChild variant="line" size="xl"><Link to="/ai-preview" onClick={() => setOpen(false)}><Sparkles /> Try AI hairstyle</Link></Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
