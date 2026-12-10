import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

type Salon = { id: string; name: string; city?: string; profile_city?: string; address?: string; contact_phone?: string; holidays_json?: string; description?: string; status: string; owner_email?: string; created_at?: string; rejection_reason?: string };

export const Route = createFileRoute("/admin/salons")({ component: AdminSalons });

function AdminSalons() {
  const [status, setStatus] = useState("pending");
  const [salons, setSalons] = useState<Salon[]>([]);
  const [error, setError] = useState("");
  const api = (import.meta.env.VITE_AUTH_API_URL as string | undefined) ?? "https://teeru-auth-api.gullapudinagendra.workers.dev";

  async function load() {
    setError("");
    const r = await fetch(api + "/api/teeru/admin/salons?status=" + status, { credentials: "include" });
    const data = await r.json();
    if (!r.ok) return setError(data.error ?? "Unable to load salons.");
    setSalons(data.salons ?? []);
  }
  useEffect(() => { void load(); }, [status]);

  async function review(id: string, action: "approve" | "reject") {
    const reason = action === "reject" ? window.prompt("Reason for rejection?") : undefined;
    if (action === "reject" && !reason) return;
    const r = await fetch(api + `/api/teeru/admin/salons/${id}/${action}`, {
      method: "POST", credentials: "include", headers: { "content-type": "application/json" },
      body: action === "reject" ? JSON.stringify({ reason }) : "{}",
    });
    const data = await r.json();
    if (!r.ok) return setError(data.error ?? "Review action failed.");
    await load();
  }

  return <main className="mx-auto max-w-6xl px-5 py-20">
    <p className="eyebrow">Admin review</p>
    <h1 className="mt-3 font-display text-5xl">Salon approvals</h1>
    <div className="mt-8 flex gap-2">{["pending", "approved", "rejected"].map((tab) =>
      <button key={tab} onClick={() => setStatus(tab)} className={`chip ${status === tab ? "border-primary bg-primary text-primary-foreground" : ""}`}>{tab}</button>
    )}</div>
    {error && <p className="mt-5 text-sm text-destructive">{error}</p>}
    <div className="mt-8 space-y-4">{salons.length === 0 ? <div className="surface p-8 text-muted-foreground">No {status} salons.</div> :
      salons.map((s) => <article key={s.id} className="surface flex flex-wrap items-center justify-between gap-5 p-6">
        <div><h2 className="font-display text-2xl">{s.name}</h2><p className="text-sm text-muted-foreground">{s.profile_city ?? s.city ?? "—"} · {s.owner_email ?? "Owner unavailable"}</p><div className="mt-3 grid gap-1 text-sm text-muted-foreground"><p><strong className="text-foreground">Contact:</strong> {s.contact_phone ?? "Not provided"}</p><p><strong className="text-foreground">Address:</strong> {s.address ?? "Not provided"}</p><p><strong className="text-foreground">Holidays:</strong> {s.holidays_json ? JSON.parse(s.holidays_json).join(", ") : "None listed"}</p></div><p className="mt-2 text-sm">{s.description ?? "No description provided."}</p>{s.rejection_reason && <p className="mt-2 text-sm text-destructive">Reason: {s.rejection_reason}</p>}</div>
        {status === "pending" && <div className="flex gap-2"><button onClick={() => void review(s.id, "approve")} className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">Approve</button><button onClick={() => void review(s.id, "reject")} className="rounded-full border border-destructive px-4 py-2 text-sm text-destructive">Reject</button></div>}
      </article>)}</div>
  </main>;
}

