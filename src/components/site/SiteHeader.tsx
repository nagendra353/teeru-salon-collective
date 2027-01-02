import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  ChevronDown,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import { clientApiOrigin } from "@/lib/client-api";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";

const CUSTOMER_NAV = [
  { to: "/salons", label: "Discover" },
  { to: "/ai-preview", label: "AI styles" },
  { to: "/profile", hash: "bookings", label: "My bookings" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const [role, setRole] = useState<string | null>(() => {
    try {
      return localStorage.getItem("teeru_role");
    } catch {
      return null;
    }
  });
  useEffect(() => {
    const syncRoleHint = () => {
      try {
        setRole(localStorage.getItem("teeru_role"));
      } catch {
        /* ignore storage restrictions */
      }
    };
    window.addEventListener("teeru:auth-changed", syncRoleHint);
    fetch(clientApiOrigin() + "/api/teeru/account", { credentials: "include" })
      .then(async (r) => (r.ok ? r.json() : undefined))
      .then((d) => {
        if (!d?.account?.role) return;
        const nextRole = d.account.role;
        setRole(nextRole);
        try {
          localStorage.setItem("teeru_role", nextRole);
        } catch {
          /* ignore storage restrictions */
        }
      })
      .catch(() => undefined);
    return () => window.removeEventListener("teeru:auth-changed", syncRoleHint);
  }, []);
  const adminNav = [
    { to: "/", label: "Home" },
    { to: "/admin/dashboard", label: "Dashboard" },
    { to: "/admin/operations", label: "Admin operations" },
    { to: "/admin/salons", label: "Salon approvals" },
    { to: "/admin/customers", label: "Accounts" },
    { to: "/admin/profile", label: "My Profile" },
  ] as const;
  const landingNav = [
    { to: "/salons", label: "Discover" },
    { to: "/ai-preview", label: "AI styles" },
    { to: "/profile", hash: "bookings", label: "My bookings" },
    { to: "/login", label: "Account" },
  ] as const;
  const isPublicHome = location.pathname === "/";
  const visibleRole = isPublicHome ? null : role;
  // The shell must be route-scoped. A persisted role is not permission to replace
  // the public/customer header on unrelated routes (for example /salons).
  const isOwnerRoute =
    location.pathname.startsWith("/owner/") &&
    !location.pathname.startsWith("/owner/login") &&
    !location.pathname.startsWith("/owner/signup");
  const isAdminRoute = location.pathname.startsWith("/admin/");
  const isOwner = isOwnerRoute;
  const isAdmin = isAdminRoute;
  const nav = isAdmin ? adminNav : visibleRole === "customer" ? CUSTOMER_NAV : landingNav;
  if (isOwner) return <OwnerHeader />;
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-5 md:px-8">
        <Logo />
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{
                className: "rounded-full bg-primary/15 px-3 py-2 text-sm text-primary",
              }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        {visibleRole && <AccountMenu role={visibleRole} />}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              className="rounded-full border border-border p-2.5 md:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="border-border bg-background">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <div className="mt-10 flex flex-col gap-6 px-2">
              {nav.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  hash={"hash" in n ? n.hash : undefined}
                  onClick={() => setOpen(false)}
                  className="font-display text-3xl"
                  activeProps={{ className: "font-display text-3xl text-primary" }}
                >
                  {n.label}
                </Link>
              ))}
              <div className="hairline my-2" />
              {visibleRole ? (
                <>
                  {visibleRole !== "salon_owner" && (
                    <Link to="/location" onClick={() => setOpen(false)} className="text-lg">
                      Change location
                    </Link>
                  )}
                  <Link
                    to={visibleRole === "salon_owner" ? "/owner/dashboard" : "/profile"}
                    onClick={() => setOpen(false)}
                    className="text-lg"
                  >
                    Profile
                  </Link>
                  {visibleRole !== "salon_owner" && (
                    <Link to="/refer" onClick={() => setOpen(false)} className="text-lg">
                      Refer & earn
                    </Link>
                  )}
                  <button
                    onClick={async () => {
                      await fetch(clientApiOrigin() + "/api/teeru/auth/logout", {
                        method: "POST",
                        credentials: "include",
                      }).catch(() => undefined);
                      setOpen(false);
                      window.location.href = "/";
                    }}
                    className="flex items-center gap-2 text-left text-lg"
                  >
                    <LogOut className="size-4" /> Log out
                  </button>
                </>
              ) : (
                <Button asChild variant="gold" size="xl">
                  <Link to="/login" onClick={() => setOpen(false)}>
                    Get started
                  </Link>
                </Button>
              )}
              <Button asChild variant="line" size="xl">
                <Link to="/ai-preview" onClick={() => setOpen(false)}>
                  <Sparkles /> Try AI hairstyle
                </Link>
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

function AccountMenu({ role }: { role: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const api =
    (import.meta.env.VITE_AUTH_API_URL as string | undefined) ??
    "https://teeru-auth-api.gullapudinagendra.workers.dev";
  const logout = async () => {
    await fetch(api + "/api/teeru/auth/logout", { method: "POST", credentials: "include" }).catch(
      () => undefined,
    );
    navigate({ to: "/" });
  };
  const bookingsActive =
    location.pathname === "/profile" &&
    (location.hash === "bookings" || location.hash === "#bookings");
  const profileActive = location.pathname === "/profile" && !bookingsActive;
  const activeClass = "block rounded-lg bg-primary/15 px-3 py-2 text-sm text-primary";
  return (
    <details className="relative hidden md:block">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-border px-3 py-2 text-sm">
        <UserRound className="size-4 text-primary" />
        <span>{role === "salon_owner" ? "Owner" : "Account"}</span>
        <ChevronDown className="size-3" />
      </summary>
      <div className="absolute right-0 top-12 z-50 min-w-44 rounded-xl border border-border bg-background p-2 shadow-xl">
        <Link
          to={role === "salon_owner" ? "/owner/dashboard" : "/profile"}
          className={
            profileActive ? activeClass : "block rounded-lg px-3 py-2 text-sm hover:bg-muted"
          }
        >
          Profile
        </Link>
        {role !== "salon_owner" && (
          <Link to="/location" className="block rounded-lg px-3 py-2 text-sm hover:bg-muted">
            Change location
          </Link>
        )}
        {role !== "salon_owner" && (
          <>
            <Link
              to="/profile"
              hash="bookings"
              className={
                bookingsActive ? activeClass : "block rounded-lg px-3 py-2 text-sm hover:bg-muted"
              }
            >
              Bookings
            </Link>
            <Link
              to="/prive"
              className="block rounded-lg px-3 py-2 text-sm hover:bg-muted"
              activeProps={{ className: activeClass }}
            >
              Points
            </Link>
            <Link
              to="/refer"
              className="block rounded-lg px-3 py-2 text-sm hover:bg-muted"
              activeProps={{ className: activeClass }}
            >
              Refer & earn
            </Link>
          </>
        )}
        <button
          onClick={() => {
            try {
              localStorage.removeItem("teeru_role");
            } catch {
              /* ignore storage restrictions */
            }
            void logout();
          }}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted"
        >
          <LogOut className="size-4" /> Log out
        </button>
      </div>
    </details>
  );
}

function OwnerHeader() {
  const [open, setOpen] = useState(false);
  const [approved, setApproved] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(true);
  useEffect(() => {
    document.body.classList.add("owner-shell");
    document.body.classList.toggle("owner-sidebar-collapsed", !toolsOpen);
    return () => {
      document.body.classList.remove("owner-shell", "owner-sidebar-collapsed");
    };
  }, [toolsOpen]);
  useEffect(() => {
    fetch(clientApiOrigin() + "/api/teeru/owner/salon", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setApproved(d?.salon?.status === "approved"))
      .catch(() => undefined);
  }, []);
  const linkClass =
    "flex items-center rounded-xl px-4 py-3 text-sm text-muted-foreground hover:bg-primary/10 hover:text-primary";
  const links = (
    <>
      <Link
        to="/owner/dashboard"
        activeProps={{ className: linkClass + " bg-primary/15 text-primary" }}
        className={linkClass}
      >
        Orders
      </Link>
      <Link
        to="/owner/sales"
        activeProps={{ className: linkClass + " bg-primary/15 text-primary" }}
        className={linkClass}
      >
        Sales
      </Link>
      <Link to="/owner/ai-credits" activeProps={{ className: linkClass + " bg-primary/15 text-primary" }} className={linkClass}>AI credits</Link>
      <Link
        to="/owner/onboarding"
        activeProps={{ className: linkClass + " bg-primary/15 text-primary" }}
        className={linkClass}
      >
        Salon listing
      </Link>
      {!approved && (
        <Link
          to="/owner/pending"
          activeProps={{ className: linkClass + " bg-primary/15 text-primary" }}
          className={linkClass}
        >
          Approval status
        </Link>
      )}
    </>
  );
  return (
    <header
      data-owner-sidebar="true"
      className={`sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur transition-all md:fixed md:inset-y-0 md:left-0 md:border-b-0 md:border-r ${toolsOpen ? "md:w-64" : "md:w-0 md:overflow-visible"}`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-5 md:flex-col md:items-stretch md:gap-8 md:px-5 md:py-8">
        <Link
          to="/owner/dashboard"
          aria-label="Teeru owner home"
          className="font-display text-xl font-semibold tracking-[.28em] text-gold md:px-4"
        >
          TEERU.
        </Link>
        <button
          type="button"
          aria-label={toolsOpen ? "Collapse owner tools" : "Expand owner tools"}
          onClick={() => setToolsOpen((v) => !v)}
          className={`hidden items-center justify-between rounded-xl border border-border px-4 py-3 text-sm text-muted-foreground hover:border-primary/60 hover:text-primary md:flex ${toolsOpen ? "" : "absolute left-3 top-4 w-12 justify-center bg-background shadow-lg"}`}
        >
          <span className={toolsOpen ? "" : "sr-only"}>Owner tools</span>
          {toolsOpen ? <PanelLeftClose className="size-4" /> : <PanelLeftOpen className="size-4" />}
        </button>
        {toolsOpen && (
          <nav aria-label="Salon owner" className="hidden flex-col gap-2 md:flex">
            {links}
          </nav>
        )}
        <Link
          to="/owner/pending"
          className="ml-auto rounded-full border border-primary/40 px-4 py-2 text-xs text-primary md:mt-auto md:text-center"
        >
          Preview listing
        </Link>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button aria-label="Owner menu" className="md:hidden">
              <Menu />
            </button>
          </SheetTrigger>
          <SheetContent>
            <SheetTitle>Salon workspace</SheetTitle>
            <nav className="flex flex-col gap-2 p-5" onClick={() => setOpen(false)}>
              {links}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
