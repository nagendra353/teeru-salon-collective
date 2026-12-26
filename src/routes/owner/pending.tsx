import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { clientApiOrigin } from "../../lib/client-api";

export const Route = createFileRoute("/owner/pending")({ component: OwnerPending });
function OwnerPending() {
  const api = clientApiOrigin();
  const navigate = useNavigate();
  const [salon, setSalon] = useState<any>(null); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  useEffect(() => { fetch(api + "/api/teeru/owner/salon", { credentials: "include" }).then(async (r) => { const p = await r.json(); if (r.status === 401 || r.status === 403) { navigate({ to: "/owner/login" }); return; } if (!r.ok) throw new Error(p.error); setSalon(p.salon); }).catch((e) => setError(e.message)).finally(() => setLoading(false)); }, []);
  const status = String(salon?.status ?? "pending").toLowerCase();
  const statusCopy: Record<string, { title: string; description: string }> = {
    approved: { title: "Your salon is live", description: "Customers can now discover your approved listing and request appointments." },
    rejected: { title: "Action needed before approval", description: "Please review the feedback below, update your details, and resubmit the salon for review." },
    suspended: { title: "Your listing is paused", description: "Your listing is temporarily unavailable. Contact Teeru support if you need help restoring it." },
    pending: { title: "Your salon is under review", description: "Your saved details are with the Teeru team. We will update this page when a decision is made." },
  };
  const copy = statusCopy[status] ?? statusCopy.pending;
  return <main className="mx-auto max-w-4xl px-5 py-16"><p className="text-xs uppercase tracking-[0.3em] text-primary">Salon owner review</p><h1 className="mt-3 text-4xl">{copy.title}</h1><p className="mt-4 max-w-2xl text-muted-foreground">{copy.description}</p>
    {loading ? <p className="mt-8 text-muted-foreground">Loading your submission…</p> : error ? <p className="mt-8 text-destructive" role="alert">{error}</p> : salon ? <section className="mt-8 rounded-2xl border border-border bg-card p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-2xl">{salon.name}</h2><p className="mt-1 text-muted-foreground">{salon.city} · {salon.contact_phone}</p></div><span className={`rounded-full border px-3 py-1 text-sm ${status === "approved" ? "border-emerald-400/40 text-emerald-300" : status === "rejected" ? "border-destructive/40 text-destructive" : "border-primary/40 text-primary"}`}>{status.replace("_", " ")}</span></div>{status === "rejected" && salon.rejection_reason ? <div className="mt-5 rounded-xl border border-destructive/30 bg-destructive/5 p-4"><p className="text-sm font-medium text-destructive">Review feedback</p><p className="mt-1 text-sm text-muted-foreground">{salon.rejection_reason}</p></div> : null}<p className="mt-4 text-sm text-muted-foreground">{salon.address}</p><div className="mt-6 grid gap-4 sm:grid-cols-2"><div><h3 className="text-sm font-medium">Opening hours</h3><ul className="mt-2 space-y-1 text-sm text-muted-foreground">{(salon.hours ?? []).filter((d: any) => d.is_open).map((d: any) => <li key={d.day}>{d.day}: {d.opens_at}–{d.closes_at}</li>)}</ul></div><div><h3 className="text-sm font-medium">Team</h3><ul className="mt-2 space-y-1 text-sm text-muted-foreground">{(salon.employees ?? []).map((e: any) => <li key={e.id ?? e.name}>{e.name} · {e.role}</li>)}</ul></div></div>{salon.holidays?.length ? <p className="mt-5 text-sm text-muted-foreground">Holiday dates: {salon.holidays.join(", ")}</p> : null}<div className="mt-6 flex flex-wrap gap-3"><Link to="/owner/onboarding" className="inline-block rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">{status === "rejected" ? "Update and resubmit" : "Edit details"}</Link>{status === "approved" && <Link to="/owner/dashboard" className="inline-block rounded-full border border-border px-4 py-2 text-sm">Open bookings</Link>}</div></section> : <Link to="/owner/onboarding" className="mt-8 inline-block rounded-full bg-primary px-5 py-3 text-primary-foreground">Add salon details</Link>}
  </main>;
}
