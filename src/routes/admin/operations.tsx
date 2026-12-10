import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Building2, Clock3, FileCheck2, Home, ShieldCheck, Users } from "lucide-react";
import { useEffect, useState } from "react";

type Salon = { id: string; name: string; status: string; owner_email?: string; created_at?: string; reviewed_at?: string; rejection_reason?: string };
type Account = { id: string; email: string; role?: string; status?: string; created_at?: string };

export const Route = createFileRoute("/admin/operations")({ component: AdminOperations });

function AdminOperations() {
  const api = (import.meta.env.VITE_AUTH_API_URL as string | undefined) ?? "https://teeru-auth-api.gullapudinagendra.workers.dev";
  const [salons, setSalons] = useState<Salon[]>([]);
  const [customers, setCustomers] = useState<Account[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  async function load() {
    setError("");
    try {
      const [pendingResponse, customerResponse] = await Promise.all([
        fetch(api + "/api/teeru/admin/salons?status=pending", { credentials: "include" }),
        fetch(api + "/api/teeru/admin/users?role=customer", { credentials: "include" }),
      ]);
      const pending = await pendingResponse.json();
      const customerData = await customerResponse.json();
      if (!pendingResponse.ok) throw new Error(pending.error ?? "Unable to load salon approvals.");
      if (!customerResponse.ok) throw new Error(customerData.error ?? "Unable to load customer accounts.");
      setSalons(pending.salons ?? []);
      setCustomers(customerData.users ?? customerData.customers ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load admin data.");
    }
  }

  useEffect(() => { void load(); }, []);

  async function review(id: string, action: "approve" | "reject" | "suspend" | "reinstate") {
    const reason = action === "reject" ? window.prompt("Reason for rejection") : undefined;
    if (action === "reject" && !reason?.trim()) return;
    setBusy(id + action);
    setError("");
    try {
      const response = await fetch(api + "/api/teeru/admin/salons/" + id + "/" + action, {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: action === "reject" ? JSON.stringify({ reason: reason?.trim() }) : "{}",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "The server rejected this admin action.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Admin action failed.");
    } finally {
      setBusy("");
    }
  }

  const cards = [
    { title: "Dashboard", text: "Overview and admin workflow", to: "/admin/dashboard", icon: Home },
    { title: "Approval queue", text: salons.length + " salon submissions waiting", to: "/admin/salons", icon: FileCheck2 },
    { title: "Customer and owner lists", text: customers.length + " customer accounts loaded", to: "/admin/customers", icon: Users },
  ];

  return <main className="mx-auto max-w-7xl px-5 py-14 md:px-8">
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div><p className="eyebrow">Protected administration</p><h1 className="mt-3 font-display text-5xl">Admin operations</h1><p className="mt-4 max-w-2xl text-muted-foreground">Review submissions, inspect account lists and record decisions from one protected workspace.</p></div>
      <Link to="/" className="chip"><Home className="size-4" /> Home</Link>
    </div>
    <section className="mt-10 grid gap-4 md:grid-cols-3">{cards.map(({ title, text, to, icon: Icon }) => <Link key={to} to={to} className="surface group p-6 transition-colors hover:border-primary/60"><div className="flex items-center justify-between"><Icon className="size-6 text-primary" /><ArrowRight className="size-4 text-muted-foreground group-hover:translate-x-1" /></div><h2 className="mt-6 font-display text-2xl">{title}</h2><p className="mt-2 text-sm text-muted-foreground">{text}</p></Link>)}</section>
    {error && <div role="alert" className="mt-6 rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">{error}</div>}
    <section className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div className="surface p-6"><div className="flex items-center gap-3"><Building2 className="size-5 text-primary" /><h2 className="font-display text-2xl">Review details</h2></div><p className="mt-2 text-sm text-muted-foreground">Every action is sent to the server, where the signed-in admin role is checked again.</p><div className="mt-6 space-y-4">{salons.length === 0 ? <p className="text-sm text-muted-foreground">No pending salon submissions.</p> : salons.map((salon) => <article key={salon.id} className="rounded-xl border border-border p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-medium">{salon.name}</h3><p className="text-sm text-muted-foreground">{salon.owner_email ?? "Owner email unavailable"}</p></div><span className="rounded-full border border-primary/40 px-2 py-1 text-xs text-primary">{salon.status}</span></div><p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><Clock3 className="size-3" /> Submitted {salon.created_at ? new Date(salon.created_at).toLocaleString() : "date unavailable"}</p><div className="mt-4 flex flex-wrap gap-2"><button disabled={!!busy} onClick={() => void review(salon.id, "approve")} className="rounded-full bg-primary px-3 py-2 text-sm text-primary-foreground">{busy === salon.id + "approve" ? "Saving…" : "Approve"}</button><button disabled={!!busy} onClick={() => void review(salon.id, "reject")} className="rounded-full border border-destructive px-3 py-2 text-sm text-destructive">{busy === salon.id + "reject" ? "Saving…" : "Reject with reason"}</button><button disabled={!!busy} onClick={() => void review(salon.id, "suspend")} className="rounded-full border border-border px-3 py-2 text-sm">Suspend</button><button disabled={!!busy} onClick={() => void review(salon.id, "reinstate")} className="rounded-full border border-border px-3 py-2 text-sm">Reinstate</button></div></article>)}</div></div>
      <div className="space-y-8"><div className="surface p-6"><div className="flex items-center gap-3"><Users className="size-5 text-primary" /><h2 className="font-display text-2xl">Customer and owner lists</h2></div><p className="mt-3 text-sm text-muted-foreground">Use the account directory to review customer and salon-owner access, status and join dates.</p><Link to="/admin/customers" className="mt-5 inline-flex items-center gap-2 text-sm text-primary">Open account lists <ArrowRight className="size-4" /></Link></div><div className="surface p-6"><div className="flex items-center gap-3"><ShieldCheck className="size-5 text-primary" /><h2 className="font-display text-2xl">Audit timestamps</h2></div><p className="mt-3 text-sm text-muted-foreground">Submission, review and account timestamps are displayed from server responses. Keep these fields in the database for traceable decisions.</p></div></div>
    </section>
  </main>;
}
