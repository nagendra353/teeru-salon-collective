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
  const landingNav = [{ to: "/", label: "Home" }, { to: "/customer/login", label: "Customer login / sign up" }, { to: "/owner/login", label: "Salon owner login / sign up" }] as const;
  const isLanding = location.pathname === "/";
  const isOwner = location.pathname.startsWith("/owner/") && !location.pathname.startsWith("/owner/login");
  const nav = isLanding ? landingNav : location.pathname.startsWith("/admin") || role === "admin" ? adminNav : NAV;
  if (isOwner) return <OwnerHeader />;
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <Logo />
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {nav.map((n) => <Link key={n.to} to={n.to} className="text-sm text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-sm text-primary" }}>{n.label}</Link>)}
        </nav>
        {!isLanding && <div className="hidden md:block"><Button asChild variant="gold"><Link to="/salons">Book now</Link></Button></div>}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild><button className="rounded-full border border-border p-2.5 md:hidden" aria-label="Open menu"><Menu className="size-5" /></button></SheetTrigger>
          <SheetContent side="right" className="border-border bg-background">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <div className="mt-10 flex flex-col gap-6 px-2">
              {nav.map((n) => <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="font-display text-3xl">{n.label}</Link>)}
              {!isLanding && <><div className="hairline my-2" />
              <Button asChild variant="gold" size="xl"><Link to="/salons" onClick={() => setOpen(false)}>Book an appointment</Link></Button>
              <Button asChild variant="line" size="xl"><Link to="/ai-preview" onClick={() => setOpen(false)}><Sparkles /> Try AI hairstyle</Link></Button></>}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

function OwnerHeader() {
  const [open, setOpen] = useState(false);
  const links = <>
    <Link to="/owner/dashboard" activeProps={{className:"text-primary"}}>Orders</Link>
    <Link to="/owner/onboarding" activeProps={{className:"text-primary"}}>Salon listing</Link>
    <Link to="/owner/pending" activeProps={{className:"text-primary"}}>Approval status</Link>
  </>;
  return <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
    <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-5 md:gap-10 md:px-8">
      <Link to="/owner/dashboard" aria-label="Teeru owner home" className="font-display text-xl font-semibold tracking-[.28em] text-gold">TEERU.</Link>
      <nav aria-label="Salon owner" className="hidden gap-7 whitespace-nowrap text-sm text-muted-foreground md:flex">{links}</nav>
      <Link to="/owner/pending" className="ml-auto rounded-full border border-primary/40 px-4 py-2 text-xs text-primary">Preview listing</Link>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild><button aria-label="Owner menu" className="md:hidden"><Menu /></button></SheetTrigger>
        <SheetContent><SheetTitle>Salon workspace</SheetTitle><nav className="flex flex-col gap-6 p-5" onClick={()=>setOpen(false)}>{links}</nav></SheetContent>
      </Sheet>
    </div>
  </header>;
}
