import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Wallet } from "lucide-react";
import { clientApiOrigin } from "@/lib/client-api";

export const Route = createFileRoute("/owner/sales")({ component: OwnerSales });
type Sale = {
  id: string;
  source: "online" | "offline";
  status: string;
  description: string;
  amountMinor: number;
  transactionDate: string;
};
type Branch = { id: string; name: string };

function OwnerSales() {
  const api = clientApiOrigin();
  const [sales, setSales] = useState<Sale[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [balance, setBalance] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    branchId: "",
    description: "",
    amount: "",
    date: new Date().toISOString().slice(0, 10),
  });
  async function load() {
    try {
      const [s, b, c] = await Promise.all([
        fetch(api + "/api/teeru/owner/sales", { credentials: "include" }),
        fetch(api + "/api/teeru/owner/branches", { credentials: "include" }),
        fetch(api + "/api/teeru/owner/ai-credits", { credentials: "include" }),
      ]);
      const sd = await s.json(),
        bd = await b.json(),
        cd = await c.json();
      if (!s.ok) throw Error(sd.error);
      setSales(sd.sales ?? []);
      setBranches(bd.branches ?? []);
      setBalance(cd.wallet?.balance ?? 0);
      if (!form.branchId && bd.branches?.[0])
        setForm((f) => ({ ...f, branchId: bd.branches[0].id }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load sales workspace.");
    }
  }
  useEffect(() => {
    void load();
  }, []);
  async function addSale(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await fetch(api + "/api/teeru/owner/sales", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          branchId: form.branchId,
          description: form.description,
          amountMinor: Math.round(Number(form.amount) * 100),
          transactionDate: form.date,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw Error(d.error);
      setForm((f) => ({ ...f, description: "", amount: "" }));
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save sale.");
    } finally {
      setBusy(false);
    }
  }
  const total = sales
    .filter((s) => s.status === "completed")
    .reduce((n, s) => n + s.amountMinor, 0);
  return (
    <main className="mx-auto max-w-7xl px-5 py-12 md:ml-64 md:px-8">
      <Link to="/owner/dashboard" className="inline-flex items-center gap-2 text-sm text-primary">
        <ArrowLeft className="size-4" />
        Owner dashboard
      </Link>
      <div className="mt-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow">Owner finance</p>
          <h1 className="mt-3 font-display text-5xl">Sales & AI credits</h1>
          <p className="mt-3 text-muted-foreground">
            One ledger for completed online bookings and owner-recorded offline sales.
          </p>
        </div>
        <div className="surface min-w-48 p-5">
          <Wallet className="size-5 text-primary" />
          <p className="mt-3 text-sm text-muted-foreground">AI image credits</p>
          <p className="mt-1 font-display text-4xl text-primary">{balance}</p>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-6 text-destructive">
          {error}
        </p>
      )}
      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="surface p-5">
          <p className="text-sm text-muted-foreground">All completed sales</p>
          <p className="mt-2 font-display text-3xl">₹{(total / 100).toLocaleString("en-IN")}</p>
        </div>
        <div className="surface p-5">
          <p className="text-sm text-muted-foreground">Online</p>
          <p className="mt-2 font-display text-3xl">
            ₹
            {(
              sales
                .filter((s) => s.source === "online" && s.status === "completed")
                .reduce((n, s) => n + s.amountMinor, 0) / 100
            ).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="surface p-5">
          <p className="text-sm text-muted-foreground">Offline</p>
          <p className="mt-2 font-display text-3xl">
            ₹
            {(
              sales
                .filter((s) => s.source === "offline" && s.status === "completed")
                .reduce((n, s) => n + s.amountMinor, 0) / 100
            ).toLocaleString("en-IN")}
          </p>
        </div>
      </section>
      <section className="surface mt-8 p-6">
        <h2 className="font-display text-2xl">Record offline sale</h2>
        <form onSubmit={addSale} className="mt-5 grid gap-4 md:grid-cols-4">
          <select
            aria-label="Branch"
            required
            value={form.branchId}
            onChange={(e) => setForm({ ...form, branchId: e.target.value })}
            className="rounded-xl border border-border bg-background px-4 py-3"
          >
            <option value="">Select branch</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <input
            aria-label="Sale description"
            required
            minLength={2}
            placeholder="Service or product"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="rounded-xl border border-border bg-background px-4 py-3"
          />
          <input
            aria-label="Amount"
            required
            min="0"
            step="0.01"
            type="number"
            placeholder="Amount in ₹"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="rounded-xl border border-border bg-background px-4 py-3"
          />
          <button
            disabled={busy}
            className="rounded-full bg-primary px-5 py-3 text-primary-foreground"
          >
            {busy ? "Saving." : "Add sale"}
          </button>
        </form>
      </section>
      <section className="mt-8">
        <h2 className="font-display text-3xl">Transactions</h2>
        <div className="mt-4 space-y-3">
          {sales.length === 0 ? (
            <div className="surface p-7 text-muted-foreground">No transactions yet.</div>
          ) : (
            sales.map((s) => (
              <article
                key={s.id}
                className="surface flex flex-wrap items-center justify-between gap-3 p-5"
              >
                <div>
                  <p className="font-medium">{s.description}</p>
                  <p className="text-sm text-muted-foreground">
                    {s.transactionDate} · {s.source}
                  </p>
                </div>
                <p className="font-display text-2xl text-primary">
                  ₹{(s.amountMinor / 100).toLocaleString("en-IN")}
                </p>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
