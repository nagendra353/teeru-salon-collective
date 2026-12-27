import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { Building2, Home, Users, ArrowRight, ShieldCheck, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

type Salon = { id: string; name: string; status: string; owner_email?: string; created_at?: string };
type Account = { id: string; email: string; role?: string; status?: string; created_at?: string };

export const Route = createFileRoute("/admin/dashboard")({
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const api = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" ? ((import.meta.env.VITE_LOCAL_API_URL as string | undefined) ?? "http://localhost:8788") : ((import.meta.env.VITE_AUTH_API_URL as string | undefined) ?? "https://teeru-auth-api.gullapudinagendra.workers.dev");
    try {
      const response = await fetch(api + "/api/teeru/account", { credentials: "include" });
      const payload = await response.json().catch(() => null) as { account?: { role?: string } } | null;
      if (!response.ok || payload?.account?.role !== "admin") throw redirect({ to: "/admin/login" });
    } catch (error) {
      if (error && typeof error === "object" && "isRedirect" in error) throw error;
      throw redirect({ to: "/admin/login" });
    }
  },
  component: AdminDashboard,
});

function AdminDashboard() {
  const navigate = useNavigate();
  const api = (import.meta.env.VITE_AUTH_API_URL as string | undefined) ?? "https://teeru-auth-api.gullapudinagendra.workers.dev";
  const [salons, setSalons] = useState<Salon[]>([]);
  const [customers, setCustomers] = useState<Account[]>([]);
  const [owners, setOwners] = useState<Account[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const origin = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" ? "http://localhost:8788" : "https://teeru-auth-api.gullapudinagendra.workers.dev";
    fetch(origin + "/api/teeru/account", { credentials: "include" }).then(async (response) => {
      const payload = await response.json().catch(() => null) as { account?: { role?: string } } | null;
      if (!response.ok || payload?.account?.role !== "admin") navigate({ to: "/admin/login", replace: true });
    }).catch(() => navigate({ to: "/admin/login", replace: true }));
  }, [navigate]);

  async function loadDashboard() {
    setLoading(true); setError("");
    try {
      const responses = await Promise.all([
        fetch(api + "/api/teeru/admin/salons?status=pending", { credentials: "include" }),
        fetch(api + "/api/teeru/admin/users?role=customer", { credentials: "include" }),
        fetch(api + "/api/teeru/admin/users?role=salon_owner", { credentials: "include" }),
      ]);
      const data = await Promise.all(responses.map((response) => response.json()));
      if (responses.every((response) => response.status === 401 || response.status === 403)) {
        navigate({ to: "/admin/login" });
        return;
      }
      const failed = responses.findIndex((response) => !response.ok);
      if (failed >= 0) throw new Error(data[failed]?.error ?? "The server could not load admin data.");
      setSalons(data[0]?.salons ?? []);
      setCustomers(data[1]?.users ?? data[1]?.customers ?? []);
      setOwners(data[2]?.users ?? data[2]?.owners ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The server could not load admin data.");
    } finally { setLoading(false); }
  }

  useEffect(() => { void loadDashboard(); }, []);

  const cards = [
    { title: "Admin operations", description: "Review salons, account lists, decisions and audit details.", to: "/admin/operations", icon: ShieldCheck, accent: "Protected workspace" },
    { title: "Salon approvals", description: "Review pending salons and manage approval decisions.", to: "/admin/salons", icon: Building2, accent: salons.length + " pending" },
    { title: "Customers", description: "View registered customer accounts and account activity.", to: "/admin/customers", icon: Users, accent: customers.length + " accounts" },
    { title: "Owner AI credits", description: "Allocate manually reconciled image credits with an audit note.", to: "/admin/credits", icon: ShieldCheck, accent: "Credit control" },
    { title: "Sales overview", description: "Compare online and offline sales across approved salon branches.", to: "/admin/sales", icon: ShieldCheck, accent: "Marketplace analytics" },
    { title: "Home page", description: "Return to the public Teeru experience.", to: "/", icon: Home, accent: "Public site" },
  ];

  return <main className="mx-auto max-w-7xl px-5 py-16 md:px-8">
    <div className="flex flex-wrap items-end justify-between gap-6"><div><p className="eyebrow">Teeru administration</p><h1 className="mt-3 font-display text-5xl">Admin dashboard</h1><p className="mt-4 max-w-xl text-muted-foreground">Live customer, owner and salon data from the protected server.</p></div><button onClick={() => void loadDashboard()} className="chip" disabled={loading}><RefreshCw className="size-4" /> {loading ? "Loading…" : "Refresh data"}</button></div>
    {error && <p role="alert" className="mt-6 rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">{error}</p>}
    <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><div className="surface p-5"><p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Accounts</p><p className="mt-3 font-display text-4xl text-primary">{customers.length + owners.length}</p><p className="text-sm text-muted-foreground">Customers and owners</p></div><div className="surface p-5"><p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Pending salons</p><p className="mt-3 font-display text-4xl text-primary">{salons.length}</p><p className="text-sm text-muted-foreground">Awaiting review</p></div><div className="surface p-5"><p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Customers</p><p className="mt-3 font-display text-4xl text-primary">{customers.length}</p><p className="text-sm text-muted-foreground">Registered accounts</p></div><div className="surface p-5"><p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Salon owners</p><p className="mt-3 font-display text-4xl text-primary">{owners.length}</p><p className="text-sm text-muted-foreground">Registered owners</p></div></section>
    <div className="mt-12 grid gap-6 md:grid-cols-4">{cards.map(({title,description,to,icon:Icon,accent}) => <Link key={to} to={to} className="surface group p-7 transition-colors hover:border-primary/60"><div className="flex items-center justify-between"><span className="rounded-full bg-primary/15 p-3 text-primary"><Icon className="size-6" /></span><ArrowRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1" /></div><p className="mt-8 text-xs uppercase tracking-[0.2em] text-primary">{accent}</p><h2 className="mt-2 font-display text-2xl">{title}</h2><p className="mt-3 text-sm text-muted-foreground">{description}</p></Link>)}</div>
    <section className="mt-8 grid gap-6 lg:grid-cols-3"><div className="surface p-6"><h2 className="font-display text-2xl">Pending salon approvals</h2>{salons.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">No pending submissions.</p> : <ul className="mt-4 space-y-3">{salons.slice(0, 5).map((salon) => <li key={salon.id} className="rounded-lg border border-border p-3"><p className="font-medium">{salon.name}</p><p className="text-xs text-muted-foreground">{salon.owner_email ?? "Owner unavailable"} · {salon.created_at ? new Date(salon.created_at).toLocaleString() : "timestamp unavailable"}</p></li>)}</ul>}<Link to="/admin/salons" className="mt-5 inline-block text-sm text-primary">Open approval queue</Link></div><div className="surface p-6"><h2 className="font-display text-2xl">Customers</h2><p className="mt-3 text-4xl text-primary">{customers.length}</p><p className="mt-1 text-sm text-muted-foreground">Accounts loaded from the server.</p><Link to="/admin/customers" className="mt-5 inline-block text-sm text-primary">Open customer list</Link></div><div className="surface p-6"><h2 className="font-display text-2xl">Salon owners</h2><p className="mt-3 text-4xl text-primary">{owners.length}</p><p className="mt-1 text-sm text-muted-foreground">Owner accounts loaded from the server.</p><Link to="/admin/operations" className="mt-5 inline-block text-sm text-primary">Review owner activity</Link></div></section>
    <section className="surface mt-8 p-7"><h2 className="font-display text-2xl">Admin workflow</h2><div className="mt-5 grid gap-4 text-sm text-muted-foreground md:grid-cols-3"><p><strong className="text-foreground">1. Review</strong><br/>Open Salon approvals and inspect submissions.</p><p><strong className="text-foreground">2. Decide</strong><br/>Approve eligible salons or reject with a reason.</p><p><strong className="text-foreground">3. Monitor</strong><br/>Use Customers and Owners to review accounts.</p></div></section>
  </main>;
}
