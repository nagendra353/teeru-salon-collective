import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

type Day = { day: string; open: boolean; from: string; to: string };
type Employee = { name: string; role: string; phone: string };

const defaultHours: Day[] = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map((day) => ({ day, open: day !== "Sunday", from: "09:00", to: "19:00" }));

export const Route = createFileRoute("/owner/onboarding")({ component: OwnerOnboarding });

function OwnerOnboarding() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Hyderabad");
  const [holidays, setHolidays] = useState("");
  const [hours, setHours] = useState(defaultHours);
  const [employees, setEmployees] = useState<Employee[]>([{ name: "", role: "Stylist", phone: "" }]);
  const [saved, setSaved] = useState(false);

  const updateHour = (index: number, patch: Partial<Day>) => setHours((items) => items.map((item, i) => i === index ? { ...item, ...patch } : item));
  const updateEmployee = (index: number, patch: Partial<Employee>) => setEmployees((items) => items.map((item, i) => i === index ? { ...item, ...patch } : item));

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const details = { name, phone, address, city, holidays: holidays.split(",").map((value) => value.trim()).filter(Boolean), hours, employees: employees.filter((employee) => employee.name.trim()) };
    localStorage.setItem("teeru_owner_salon_details", JSON.stringify(details));
    setSaved(true);
    setTimeout(() => navigate({ to: "/owner/pending" }), 500);
  }

  return <main className="mx-auto max-w-5xl px-5 py-16">
    <div className="mb-10">
      <p className="text-xs uppercase tracking-[0.3em] text-primary">Salon owner setup</p>
      <h1 className="mt-3 text-4xl">Tell customers about your salon</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">Add the details customers need before your salon can be approved and listed.</p>
    </div>
    <form onSubmit={submit} className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="text-xl">Salon details</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="space-y-2"><span className="text-sm">Shop name</span><input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Root & Ritual" className="w-full rounded-xl border border-border bg-background px-4 py-3" /></label>
          <label className="space-y-2"><span className="text-sm">Contact number</span><input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className="w-full rounded-xl border border-border bg-background px-4 py-3" /></label>
          <label className="space-y-2 md:col-span-2"><span className="text-sm">Address</span><textarea required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, building, landmark" rows={2} className="w-full rounded-xl border border-border bg-background px-4 py-3" /></label>
          <label className="space-y-2"><span className="text-sm">Location / city</span><input required value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-3" /></label>
          <label className="space-y-2"><span className="text-sm">Holidays</span><input value={holidays} onChange={(e) => setHolidays(e.target.value)} placeholder="e.g. Every Sunday, 15 Aug" className="w-full rounded-xl border border-border bg-background px-4 py-3" /></label>
        </div>
      </section>
      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="text-xl">Opening hours</h2>
        <div className="mt-5 space-y-3">{hours.map((item, index) => <div key={item.day} className="grid items-center gap-3 sm:grid-cols-[1fr_auto_130px_130px]"><span>{item.day}</span><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={item.open} onChange={(e) => updateHour(index, { open: e.target.checked })} /> Open</label><input type="time" disabled={!item.open} value={item.from} onChange={(e) => updateHour(index, { from: e.target.value })} className="rounded-lg border border-border bg-background px-3 py-2" /><input type="time" disabled={!item.open} value={item.to} onChange={(e) => updateHour(index, { to: e.target.value })} className="rounded-lg border border-border bg-background px-3 py-2" /></div>)}</div>
      </section>
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center justify-between"><div><h2 className="text-xl">Employee profiles</h2><p className="mt-1 text-sm text-muted-foreground">Add the team customers can book with.</p></div><button type="button" onClick={() => setEmployees([...employees, { name: "", role: "Stylist", phone: "" }])} className="rounded-full border border-border px-4 py-2 text-sm">Add employee</button></div>
        <div className="mt-5 space-y-3">{employees.map((employee, index) => <div key={index} className="grid gap-3 md:grid-cols-3"><input value={employee.name} onChange={(e) => updateEmployee(index, { name: e.target.value })} placeholder="Full name" className="rounded-lg border border-border bg-background px-3 py-2" /><input value={employee.role} onChange={(e) => updateEmployee(index, { role: e.target.value })} placeholder="Role" className="rounded-lg border border-border bg-background px-3 py-2" /><input value={employee.phone} onChange={(e) => updateEmployee(index, { phone: e.target.value })} placeholder="Contact number" className="rounded-lg border border-border bg-background px-3 py-2" /></div>)}</div>
      </section>
      <div className="flex items-center gap-4"><button type="submit" className="rounded-full bg-primary px-6 py-3 text-primary-foreground">Submit for approval</button><Link to="/owner/pending" className="text-sm text-muted-foreground underline">View submission status</Link>{saved && <span className="text-sm text-primary">Saved. Opening review status…</span>}</div>
    </form>
  </main>;
}
