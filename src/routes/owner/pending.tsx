import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/owner/pending")({ component: OwnerPending });

function OwnerPending() {
  const [details, setDetails] = useState<any>(null);
  useEffect(() => {
    try { const value = localStorage.getItem("teeru_owner_salon_details"); if (value) setDetails(JSON.parse(value)); } catch {}
  }, []);
  return <main className="mx-auto max-w-4xl px-5 py-16">
    <p className="text-xs uppercase tracking-[0.3em] text-primary">Salon owner review</p>
    <h1 className="mt-3 text-4xl">Your salon is ready for approval</h1>
    <p className="mt-4 max-w-2xl text-muted-foreground">We’ll review your salon details before publishing the listing. You can update them while they are pending.</p>
    {details ? <section className="mt-8 rounded-2xl border border-border bg-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-2xl">{details.name}</h2><p className="mt-1 text-muted-foreground">{details.city} · {details.phone}</p></div><span className="rounded-full border border-primary/40 px-3 py-1 text-sm text-primary">Pending review</span></div>
      <p className="mt-4 text-sm text-muted-foreground">{details.address}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2"><div><h3 className="text-sm font-medium">Opening hours</h3><ul className="mt-2 space-y-1 text-sm text-muted-foreground">{(details.hours ?? []).filter((day: any) => day.open).map((day: any) => <li key={day.day}>{day.day}: {day.from}–{day.to}</li>)}</ul></div><div><h3 className="text-sm font-medium">Team</h3><ul className="mt-2 space-y-1 text-sm text-muted-foreground">{(details.employees ?? []).map((employee: any) => <li key={employee.name}>{employee.name} · {employee.role}</li>)}</ul></div></div>
      {details.holidays?.length ? <p className="mt-5 text-sm text-muted-foreground">Holidays: {details.holidays.join(", ")}</p> : null}
      <Link to="/owner/onboarding" className="mt-6 inline-block rounded-full border border-border px-4 py-2 text-sm">Edit details</Link>
    </section> : <Link to="/owner/onboarding" className="mt-8 inline-block rounded-full bg-primary px-5 py-3 text-primary-foreground">Add salon details</Link>}
  </main>;
}
