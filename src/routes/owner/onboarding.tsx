import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

type Day = { day: string; open: boolean; from: string; to: string };
type Employee = { name: string; role: string; phone: string; profileConsent: boolean; photoConsent: boolean };
const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const defaultHours: Day[] = days.map((day) => ({ day, open: day !== "Sunday", from: "09:00", to: "19:00" }));
const emptyEmployee = (): Employee => ({ name: "", role: "Stylist", phone: "", profileConsent: false, photoConsent: false });

export const Route = createFileRoute("/owner/onboarding")({ component: OwnerOnboarding });

function OwnerOnboarding() {
  const api = (import.meta.env.VITE_AUTH_API_URL as string | undefined) ?? "https://teeru-auth-api.gullapudinagendra.workers.dev";
  const navigate = useNavigate();
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [address, setAddress] = useState(""); const [city, setCity] = useState("Hyderabad");
  const [holidays, setHolidays] = useState(""); const [hours, setHours] = useState(defaultHours); const [employees, setEmployees] = useState<Employee[]>([emptyEmployee()]);
  const [busy, setBusy] = useState(true); const [error, setError] = useState(""); const [saved, setSaved] = useState(false);

  useEffect(() => { fetch(api + "/api/teeru/owner/salon", { credentials: "include" }).then(async (r) => { const p = await r.json(); if (!r.ok) throw new Error(p.error); const s = p.salon; if (!s) return; setName(s.name ?? ""); setPhone(s.contact_phone ?? ""); setAddress(s.address ?? ""); setCity(s.city ?? "Hyderabad"); setHolidays((s.holidays ?? []).join(", ")); if (s.hours?.length) setHours(days.map((day) => { const h = s.hours.find((x: any) => x.day === day); return { day, open: Boolean(h?.is_open), from: h?.opens_at ?? "09:00", to: h?.closes_at ?? "19:00" }; })); if (s.employees?.length) setEmployees(s.employees); }).catch((e) => setError(e.message)).finally(() => setBusy(false)); }, []);
  const updateHour = (index: number, patch: Partial<Day>) => setHours((items) => items.map((item, i) => i === index ? { ...item, ...patch } : item));
  const updateEmployee = (index: number, patch: Partial<Employee>) => setEmployees((items) => items.map((item, i) => i === index ? { ...item, ...patch } : item));

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setSaved(false);
    try { const response = await fetch(api + "/api/teeru/owner/salon", { method: "PUT", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, phone, address, city, holidays: holidays.split(",").map((v) => v.trim()).filter(Boolean), hours, employees: employees.filter((e) => e.name.trim()) }) }); const payload = await response.json(); if (!response.ok) throw new Error(payload.error ?? "Could not save salon details."); setSaved(true); setTimeout(() => navigate({ to: "/owner/pending" }), 500); } catch (e) { setError(e instanceof Error ? e.message : "Could not save salon details."); } finally { setBusy(false); }
  }

  return <main className="mx-auto max-w-5xl px-5 py-16">
    <div className="mb-10"><p className="text-xs uppercase tracking-[0.3em] text-primary">Salon owner setup</p><h1 className="mt-3 text-4xl">Tell customers about your salon</h1><p className="mt-3 max-w-2xl text-muted-foreground">Your details are saved securely and sent to the admin approval queue.</p></div>
    {error && <p className="mb-5 rounded-xl border border-destructive/40 p-4 text-sm text-destructive" role="alert">{error}</p>}
    <form onSubmit={submit} className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6"><h2 className="text-xl">Salon details</h2><div className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="space-y-2"><span className="text-sm">Shop name</span><input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-3" /></label>
        <label className="space-y-2"><span className="text-sm">Contact number</span><input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-3" /></label>
        <label className="space-y-2 md:col-span-2"><span className="text-sm">Address</span><textarea required value={address} onChange={(e) => setAddress(e.target.value)} rows={2} className="w-full rounded-xl border border-border bg-background px-4 py-3" /></label>
        <label className="space-y-2"><span className="text-sm">Location / city</span><input required value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-3" /></label>
        <label className="space-y-2"><span className="text-sm">Holiday dates</span><input value={holidays} onChange={(e) => setHolidays(e.target.value)} placeholder="YYYY-MM-DD, YYYY-MM-DD" className="w-full rounded-xl border border-border bg-background px-4 py-3" /><span className="text-xs text-muted-foreground">Use comma-separated dates.</span></label>
      </div></section>
      <section className="rounded-2xl border border-border bg-card p-6"><h2 className="text-xl">Opening hours</h2><div className="mt-5 space-y-3">{hours.map((item, index) => <div key={item.day} className="grid items-center gap-3 sm:grid-cols-[1fr_auto_130px_130px]"><span>{item.day}</span><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={item.open} onChange={(e) => updateHour(index, { open: e.target.checked })} /> Open</label><input type="time" disabled={!item.open} value={item.from} onChange={(e) => updateHour(index, { from: e.target.value })} className="rounded-lg border border-border bg-background px-3 py-2" /><input type="time" disabled={!item.open} value={item.to} onChange={(e) => updateHour(index, { to: e.target.value })} className="rounded-lg border border-border bg-background px-3 py-2" /></div>)}</div></section>
      <section className="rounded-2xl border border-border bg-card p-6"><div className="flex items-center justify-between"><div><h2 className="text-xl">Employee profiles</h2><p className="mt-1 text-sm text-muted-foreground">Consent flags are stored with each profile.</p></div><button type="button" onClick={() => setEmployees([...employees, emptyEmployee()])} className="rounded-full border border-border px-4 py-2 text-sm">Add employee</button></div><div className="mt-5 space-y-4">{employees.map((employee, index) => <div key={index} className="grid gap-3 md:grid-cols-3"><input value={employee.name} onChange={(e) => updateEmployee(index, { name: e.target.value })} placeholder="Full name" className="rounded-lg border border-border bg-background px-3 py-2" /><input value={employee.role} onChange={(e) => updateEmployee(index, { role: e.target.value })} placeholder="Role" className="rounded-lg border border-border bg-background px-3 py-2" /><input value={employee.phone} onChange={(e) => updateEmployee(index, { phone: e.target.value })} placeholder="Contact number" className="rounded-lg border border-border bg-background px-3 py-2" /><label className="text-xs"><input type="checkbox" checked={employee.profileConsent} onChange={(e) => updateEmployee(index, { profileConsent: e.target.checked })} /> May publish profile</label><label className="text-xs"><input type="checkbox" checked={employee.photoConsent} onChange={(e) => updateEmployee(index, { photoConsent: e.target.checked })} /> May publish photo</label></div>)}</div></section>
      <div className="flex items-center gap-4"><button disabled={busy} type="submit" className="rounded-full bg-primary px-6 py-3 text-primary-foreground">{busy ? "Saving…" : "Submit for approval"}</button><Link to="/owner/pending" className="text-sm text-muted-foreground underline">View submission status</Link>{saved && <span className="text-sm text-primary">Saved securely.</span>}</div>
    </form>
  </main>;
}
