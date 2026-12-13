import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

type Booking = { id:string; reference:string; customerUserId:string; serviceName:string; bookingDate:string; bookingTime:string; status:string; };

export const Route = createFileRoute("/owner/dashboard")({ component: OwnerDashboard });

function OwnerDashboard() {
  const [branchId, setBranchId] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [message, setMessage] = useState("");

  async function loadBookings() {
    if (!branchId.trim()) return setMessage("Enter your branch ID.");
    const response = await fetch("/api/teeru/bookings?branchId=" + encodeURIComponent(branchId.trim()), { credentials: "include" });
    const payload = await response.json() as { bookings?: Booking[]; error?: string };
    if (!response.ok) return setMessage(payload.error ?? "Unable to load bookings.");
    setBookings(payload.bookings ?? []);
    setMessage("");
  }

  async function updateStatus(id: string, status: string) {
    const response = await fetch("/api/teeru/bookings/" + id + "/status", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ status }) });
    const payload = await response.json() as { error?: string };
    if (!response.ok) return setMessage(payload.error ?? "Unable to update booking.");
    await loadBookings();
  }

  return (
    <section className="mx-auto min-h-[calc(100vh-8rem)] max-w-6xl px-5 py-12 md:px-8">
      <p className="eyebrow">Salon workspace</p>
      <h1 className="mt-3 font-display text-5xl text-foreground">Owner dashboard</h1>
      <p className="mt-3 text-muted-foreground">Review requests and manage bookings for your branch.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface p-5"><p className="text-xs uppercase tracking-widest text-muted-foreground">Today</p><p className="mt-3 font-display text-3xl">{bookings.filter((b) => b.bookingDate === new Date().toISOString().slice(0, 10)).length}</p><p className="mt-1 text-sm text-muted-foreground">Appointments</p></div>
        <div className="surface p-5"><p className="text-xs uppercase tracking-widest text-muted-foreground">Requests</p><p className="mt-3 font-display text-3xl">{bookings.filter((b) => b.status === "requested").length}</p><p className="mt-1 text-sm text-muted-foreground">Awaiting response</p></div>
        <div className="surface p-5"><p className="text-xs uppercase tracking-widest text-muted-foreground">Confirmed</p><p className="mt-3 font-display text-3xl">{bookings.filter((b) => b.status === "confirmed").length}</p><p className="mt-1 text-sm text-muted-foreground">Upcoming visits</p></div>
        <div className="surface p-5"><p className="text-xs uppercase tracking-widest text-muted-foreground">Workspace</p><p className="mt-3 font-display text-xl text-primary">Live</p><p className="mt-1 text-sm text-muted-foreground">Server connected</p></div>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href="/owner/onboarding" className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary">Edit salon profile</a>
        <a href="/owner/pending" className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary">View approval status</a>
        <a href="/owner/dashboard" className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">Refresh bookings</a>
      </div>
      <div className="surface mt-8 flex flex-wrap items-end gap-3 p-5">
        <div className="min-w-72 flex-1">
          <label className="text-sm font-medium" htmlFor="branch-id">Branch ID</label>
          <input id="branch-id" value={branchId} onChange={(event) => setBranchId(event.target.value)} placeholder="Paste your branch ID" className="mt-2 w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
        </div>
        <button onClick={loadBookings} className="rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90">Load bookings</button>
      </div>
      {message && <p className="mt-4 text-sm text-destructive" role="alert">{message}</p>}
      <div className="surface mt-6 overflow-hidden">
        <div className="border-b border-border px-5 py-4"><h2 className="font-display text-2xl">Bookings</h2></div>
        {bookings.length === 0 ? <p className="px-5 py-8 text-sm text-muted-foreground">No bookings loaded yet.</p> : <div className="divide-y divide-border">{bookings.map((booking) => <div key={booking.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"><div><p className="font-medium">{booking.reference}</p><p className="text-sm text-muted-foreground">{booking.serviceName} · {booking.bookingDate} at {booking.bookingTime}</p><p className="text-xs text-muted-foreground">Customer: {booking.customerUserId}</p></div><div className="flex items-center gap-2"><span className="rounded-full border border-border px-3 py-1 text-xs capitalize">{booking.status}</span>{booking.status === "requested" && <><button onClick={() => updateStatus(booking.id, "confirmed")} className="rounded-full bg-primary px-3 py-2 text-xs text-primary-foreground">Accept</button><button onClick={() => updateStatus(booking.id, "declined")} className="rounded-full border border-border px-3 py-2 text-xs">Decline</button></>}{booking.status === "confirmed" && <button onClick={() => updateStatus(booking.id, "cancelled")} className="rounded-full border border-border px-3 py-2 text-xs">Cancel</button>}</div></div>)}</div>}
      </div>
    </section>
  );
}
