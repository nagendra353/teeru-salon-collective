import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

type Account = { id: string; email: string; role?: string; credits?: number; created_at?: string };
export const Route = createFileRoute("/admin/customers")({ component: AdminCustomers });
function AdminCustomers() {
  const api = (import.meta.env.VITE_AUTH_API_URL as string | undefined) ?? "https://teeru-auth-api.gullapudinagendra.workers.dev";
  const [customers, setCustomers] = useState<Account[]>([]); const [owners, setOwners] = useState<Account[]>([]); const [error, setError] = useState(""); const [selected, setSelected] = useState<Account | null>(null);
  useEffect(() => { Promise.all(["customer","salon_owner"].map(role => fetch(api + "/api/teeru/admin/users?role=" + role, { credentials:"include" }).then(async r => { const d=await r.json(); if(!r.ok) throw new Error(d.error); return d.users ?? []; }))).then(([c,o])=>{setCustomers(c);setOwners(o)}).catch(e=>setError(e.message)); }, []);
  async function removeAccount(a: Account) {
    if (!window.confirm("Delete " + a.email + "? This permanently removes the account and related salon data.")) return;
    const response = await fetch(api + "/api/teeru/admin/users/" + a.id, { method: "DELETE", credentials: "include" });
    const data = await response.json();
    if (!response.ok) return setError(data.error ?? "Unable to delete account.");
    setSelected(null);
    if (a.role === "customer") setCustomers((items) => items.filter((item) => item.id !== a.id)); else setOwners((items) => items.filter((item) => item.id !== a.id));
  }
  const row=(a:Account)=><div key={a.id} className="rounded-xl border border-border p-4"><button onClick={()=>setSelected(a)} className="w-full text-left"><p className="font-medium">{a.email}</p><p className="mt-1 text-xs text-muted-foreground">{a.role} · {a.created_at ? new Date(a.created_at).toLocaleString() : "Join date unavailable"}</p></button><button onClick={()=>void removeAccount(a)} className="mt-3 text-xs text-destructive underline">Delete account</button></div>;
  return <main className="mx-auto max-w-6xl px-5 py-16"><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">Protected directory</p><h1 className="mt-3 font-display text-5xl">Customer & owner accounts</h1><p className="mt-4 text-muted-foreground">Select an account to inspect its server-provided details.</p></div><Link to="/admin/profile" className="chip">My admin profile</Link></div>{error&&<p className="mt-6 text-destructive">{error}</p>}<div className="mt-10 grid gap-8 lg:grid-cols-2"><section className="surface p-6"><h2 className="font-display text-2xl">Customers ({customers.length})</h2><div className="mt-5 space-y-3">{customers.length?customers.map(row):<p className="text-sm text-muted-foreground">No customers found.</p>}</div></section><section className="surface p-6"><h2 className="font-display text-2xl">Salon owners ({owners.length})</h2><div className="mt-5 space-y-3">{owners.length?owners.map(row):<p className="text-sm text-muted-foreground">No owners found.</p>}</div></section></div>{selected&&<div className="surface mt-8 p-7"><div className="flex items-start justify-between"><div><p className="eyebrow">Account details</p><h2 className="mt-2 font-display text-3xl">{selected.email}</h2></div><button onClick={()=>setSelected(null)} className="chip">Close</button></div><dl className="mt-6 grid gap-4 sm:grid-cols-3"><div><dt className="text-xs uppercase text-muted-foreground">Role</dt><dd className="mt-1">{selected.role}</dd></div><div><dt className="text-xs uppercase text-muted-foreground">Credits</dt><dd className="mt-1">{selected.credits ?? 0}</dd></div><div><dt className="text-xs uppercase text-muted-foreground">Joined</dt><dd className="mt-1">{selected.created_at ? new Date(selected.created_at).toLocaleString() : "Unavailable"}</dd></div></dl></div>}</main>;
}
