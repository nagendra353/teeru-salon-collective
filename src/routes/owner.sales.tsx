import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { clientApiOrigin } from "@/lib/client-api";

export const Route = createFileRoute("/owner/sales")({ beforeLoad: async () => { if (typeof window === "undefined") return; const r = await fetch(clientApiOrigin() + "/api/teeru/account", { credentials: "include" }); const p = await r.json().catch(() => null) as { account?: { role?: string } } | null; if (!r.ok || p?.account?.role !== "salon_owner") throw redirect({ to: "/owner/login" }); }, component: OwnerSales });
type Sale = { id: string; source: string; status: string; description: string; amountMinor: number; paymentMethod: string; staffName: string; transactionDate: string };
type Branch = { id: string };

function OwnerSales() {
  const api = clientApiOrigin();
  const [sales, setSales] = useState<Sale[]>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ branchId: "", description: "", gross: "", paymentMethod: "upi", staffName: "", date: new Date().toISOString().slice(0, 10) });
  async function load() {
    try {
      const [s, b] = await Promise.all([fetch(api + "/api/teeru/owner/sales", { credentials: "include" }), fetch(api + "/api/teeru/owner/branches", { credentials: "include" })]);
      const sd = await s.json(); const bd = (await b.json()) as { branches?: Branch[] };
      if (!s.ok) throw Error(sd.error ?? "Sales could not load."); setSales(sd.sales ?? []);
      if (!form.branchId && bd.branches?.[0]) setForm((f) => ({ ...f, branchId: bd.branches![0].id }));
    } catch (e) { setError(e instanceof Error ? e.message : "Sales could not load."); }
  }
  useEffect(() => { void load(); }, []);
  async function add(e: React.FormEvent) {
    e.preventDefault(); setError("");
    const r = await fetch(api + "/api/teeru/owner/sales", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...form, grossAmountMinor: Math.round(Number(form.gross) * 100), discountMinor: 0, quantity: 1, transactionDate: form.date, customerType: "walk_in", notes: "" }) });
    const d = await r.json(); if (!r.ok) return setError(d.error ?? "Sale could not be saved.");
    setForm((f) => ({ ...f, description: "", gross: "", staffName: "" })); await load();
  }
  async function voidSale(id: string) { const reason = window.prompt("Why are you voiding this sale?"); if (!reason?.trim()) return; const r = await fetch(api + "/api/teeru/owner/sales/" + id, { method: "DELETE", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ reason }) }); if (!r.ok) { const d = await r.json(); setError(d.error ?? "Could not void sale."); } else await load(); }
  const completed = sales.filter((s) => s.status === "completed"); const sum = (rows: Sale[]) => rows.reduce((n, s) => n + s.amountMinor, 0);
  return <main className="mx-auto max-w-7xl px-5 py-12 md:ml-64 md:px-8"><Link to="/owner/dashboard" className="inline-flex items-center gap-2 text-sm text-primary"><ArrowLeft className="size-4" />Owner dashboard</Link><div className="mt-8"><p className="eyebrow">Owner finance</p><h1 className="mt-3 font-display text-5xl">Sales register</h1><p className="mt-3 text-muted-foreground">Track online and offline sales in one ledger.</p></div>
    {error && <p role="alert" className="mt-5 text-destructive">{error}</p>}
    <section className="mt-8 grid gap-4 sm:grid-cols-3">{[["Total", completed], ["Online", completed.filter((s) => s.source === "online")], ["Offline", completed.filter((s) => s.source === "offline")]].map(([label, rows]) => <div key={label as string} className="surface p-5"><p className="text-sm text-muted-foreground">{label as string}</p><p className="mt-2 font-display text-3xl">&#8377;{(sum(rows as Sale[]) / 100).toLocaleString("en-IN")}</p></div>)}</section>
    <section className="surface mt-8 p-6"><h2 className="font-display text-2xl">Record offline sale</h2><form onSubmit={add} className="mt-5 grid gap-4 md:grid-cols-3"><label className="grid gap-2 text-sm text-muted-foreground">Sale date<input required type="date" aria-label="Sale date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="input" /></label><label className="grid gap-2 text-sm text-muted-foreground">Worker name<input aria-label="Worker name" placeholder="Worker name" value={form.staffName} onChange={(e) => setForm({ ...form, staffName: e.target.value })} className="input" /></label><label className="grid gap-2 text-sm text-muted-foreground">Service type<input required minLength={2} aria-label="Service type" placeholder="Service type" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input" /></label><label className="grid gap-2 text-sm text-muted-foreground">Amount (INR)<input required min="0" step="0.01" type="number" aria-label="Amount" placeholder="Amount" value={form.gross} onChange={(e) => setForm({ ...form, gross: e.target.value })} className="input" /></label><label className="grid gap-2 text-sm text-muted-foreground">Payment method<select aria-label="Payment method" value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })} className="input"><option value="cash">Cash</option><option value="upi">UPI</option><option value="card">Card</option><option value="other">Other</option></select></label><button className="self-end rounded-full bg-primary px-5 py-3 text-primary-foreground">Add sale</button></form></section>
    <section className="mt-8"><h2 className="font-display text-3xl">Transactions</h2><div className="surface mt-4 overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b border-border text-xs uppercase tracking-[0.15em] text-muted-foreground"><tr>{["Date", "Worker", "Service type", "Source", "Payment", "Amount", "Status", "Action"].map((h) => <th key={h} className="px-5 py-4">{h}</th>)}</tr></thead><tbody>{sales.map((s) => <tr key={s.id} className="border-b border-border/60 last:border-0"><td className="px-5 py-4">{s.transactionDate}</td><td className="px-5 py-4">{s.staffName || "-"}</td><td className="px-5 py-4">{s.description}</td><td className="px-5 py-4 capitalize">{s.source}</td><td className="px-5 py-4 uppercase">{s.paymentMethod}</td><td className="px-5 py-4 text-right font-display text-xl text-primary">&#8377;{(s.amountMinor / 100).toLocaleString("en-IN")}</td><td className="px-5 py-4 capitalize">{s.status}</td><td className="px-5 py-4">{s.source === "offline" && s.status === "completed" && <button type="button" onClick={() => void voidSale(s.id)} className="text-sm text-destructive underline">Void</button>}</td></tr>)}</tbody></table></div></section></main>;
}
