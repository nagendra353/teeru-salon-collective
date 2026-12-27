import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { clientApiOrigin } from "@/lib/client-api";
export const Route = createFileRoute("/owner/sales")({ component: OwnerSales });
type Sale = {
  id: string;
  source: string;
  status: string;
  description: string;
  amountMinor: number;
  paymentMethod: string;
  staffName: string;
  transactionDate: string;
};
type Branch = { id: string; name: string };
function OwnerSales() {
  const api = clientApiOrigin();
  const [sales, setSales] = useState<Sale[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [balance, setBalance] = useState(0);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    branchId: "",
    description: "",
    gross: "",
    discount: "0",
    paymentMethod: "upi",
    customerType: "walk_in",
    staffName: "",
    quantity: "1",
    date: new Date().toISOString().slice(0, 10),
    notes: "",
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
      setError(e instanceof Error ? e.message : "Sales could not load.");
    }
  }
  useEffect(() => {
    void load();
  }, []);
  async function add(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch(api + "/api/teeru/owner/sales", {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...form,
        grossAmountMinor: Math.round(Number(form.gross) * 100),
        discountMinor: Math.round(Number(form.discount) * 100),
        quantity: Number(form.quantity),
        transactionDate: form.date,
      }),
    });
    const d = await r.json();
    if (!r.ok) return setError(d.error ?? "Sale could not be saved.");
    setForm((f) => ({ ...f, description: "", gross: "", discount: "0", notes: "" }));
    await load();
  }
  async function voidSale(id: string) {
    const reason = window.prompt("Why are you voiding this sale?");
    if (!reason?.trim()) return;
    const r = await fetch(api + "/api/teeru/owner/sales/" + id, {
      method: "DELETE",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ reason }),
    });
    if (!r.ok) {
      const d = await r.json();
      setError(d.error ?? "Could not void sale.");
    } else await load();
  }
  const completed = sales.filter((s) => s.status === "completed");
  const sum = (x: Sale[]) => x.reduce((n, s) => n + s.amountMinor, 0);
  return (
    <main className="mx-auto max-w-7xl px-5 py-12 md:ml-64 md:px-8">
      <Link to="/owner/dashboard" className="inline-flex items-center gap-2 text-sm text-primary">
        <ArrowLeft className="size-4" />
        Owner dashboard
      </Link>
      <div className="mt-8 flex items-end justify-between">
        <div>
          <p className="eyebrow">Owner finance</p>
          <h1 className="mt-3 font-display text-5xl">Sales register</h1>
          <p className="mt-3 text-muted-foreground">
            Track online and offline sales in one ledger.
          </p>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-5 text-destructive">
          {error}
        </p>
      )}
      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          ["Total", completed],
          ["Online", completed.filter((s) => s.source === "online")],
          ["Offline", completed.filter((s) => s.source === "offline")],
        ].map(([label, rows]) => (
          <div key={label as string} className="surface p-5">
            <p className="text-sm text-muted-foreground">{label as string}</p>
            <p className="mt-2 font-display text-3xl">
              ₹{(sum(rows as Sale[]) / 100).toLocaleString("en-IN")}
            </p>
          </div>
        ))}
      </section>
      <section className="surface mt-8 p-6">
        <h2 className="font-display text-2xl">Record offline sale</h2>
        <form onSubmit={add} className="mt-5 grid gap-4 md:grid-cols-4">
          <input
            required
            minLength={2}
            aria-label="Service type"
            placeholder="Service type"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input"
          />
          <input
            required
            min="0"
            step="0.01"
            type="number"
            aria-label="Gross amount"
            placeholder="Gross amount ₹"
            value={form.gross}
            onChange={(e) => setForm({ ...form, gross: e.target.value })}
            className="input"
          />
          <input
            min="0"
            step="0.01"
            type="number"
            aria-label="Discount"
            placeholder="Discount ₹"
            value={form.discount}
            onChange={(e) => setForm({ ...form, discount: e.target.value })}
            className="input"
          />
          <select
            aria-label="Payment method"
            value={form.paymentMethod}
            onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
            className="input"
          >
            <option value="cash">Cash</option>
            <option value="upi">UPI</option>
            <option value="card">Card</option>
            <option value="other">Other</option>
          </select>
          <select
            aria-label="Customer type"
            value={form.customerType}
            onChange={(e) => setForm({ ...form, customerType: e.target.value })}
            className="input"
          >
            <option value="walk_in">Walk-in</option>
            <option value="existing">Existing</option>
            <option value="unknown">Unknown</option>
          </select>
          <input
            aria-label="Staff name"
            placeholder="Staff member"
            value={form.staffName}
            onChange={(e) => setForm({ ...form, staffName: e.target.value })}
            className="input"
          />
          <input
            required
            type="date"
            aria-label="Sale date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="input"
          />
          <input
            type="number"
            min="1"
            aria-label="Quantity"
            placeholder="Quantity"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            className="input"
          />
          <input
            aria-label="Notes"
            placeholder="Notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="input md:col-span-2"
          />
          <button className="rounded-full bg-primary px-5 py-3 text-primary-foreground">
            Add sale
          </button>
        </form>
      </section>
      <section className="mt-8">
        <h2 className="font-display text-3xl">Transactions</h2>
        <div className="surface mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-[0.15em] text-muted-foreground"><tr><th className="px-5 py-4">Date</th><th className="px-5 py-4">Worker</th><th className="px-5 py-4">Service type</th><th className="px-5 py-4">Source</th><th className="px-5 py-4">Payment</th><th className="px-5 py-4 text-right">Amount</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Action</th></tr></thead>
            <tbody>
          {sales.map((s) => (
            <tr key={s.id} className="border-b border-border/60 last:border-0">
              <td className="px-5 py-4">{s.transactionDate}</td><td className="px-5 py-4">{s.staffName || "—"}</td><td className="px-5 py-4">{s.description}</td><td className="px-5 py-4 capitalize">{s.source}</td><td className="px-5 py-4 uppercase">{s.paymentMethod}</td><td className="px-5 py-4 text-right font-display text-xl text-primary">₹{(s.amountMinor / 100).toLocaleString("en-IN")}</td><td className="px-5 py-4 capitalize">{s.status}</td><td className="px-5 py-4">
                {s.source === "offline" && s.status === "completed" && (
                  <button type="button" onClick={() => void voidSale(s.id)} className="text-sm text-destructive underline">Void</button>
                )}
              </td>
              {/*
                <p>
                  {s.description} · {s.paymentMethod.toUpperCase()}
                </p>
                <p className="text-sm text-muted-foreground">
                  {s.transactionDate} · {s.source} · {s.staffName || "Staff not recorded"} ·{" "}
                  {s.status}
                </p>
              </div>
              <div className="flex gap-4">
                <p className="font-display text-2xl text-primary">
                  ₹{(s.amountMinor / 100).toLocaleString("en-IN")}
                </p>
                {s.source === "offline" && s.status === "completed" && (
                  <button
                    type="button"
                    onClick={() => void voidSale(s.id)}
                    className="text-sm text-destructive underline"
                  >
                    Void
                  </button>
                )}
              </div>
              */}
            </tr>
          ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
