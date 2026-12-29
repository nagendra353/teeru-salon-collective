import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarCheck, CalendarDays, ChevronRight, Crown, MapPin, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { clientApiOrigin } from "@/lib/client-api";

type Account = { email?: string; credits?: number; role?: string; full_name?: string | null; phone?: string | null; city?: string | null };
type Booking = { id: string; reference: string; serviceName: string; bookingDate: string; bookingTime: string; status: string; priceMinor?: number; finalAmountMinor?: number | null };

export const Route = createFileRoute("/profile")({ component: ProfilePage });

function ProfilePage() {
  const api = clientApiOrigin();
  const [account, setAccount] = useState<Account | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);

  const loadAccount = () => {
    setLoading(true); setError("");
    fetch(api + "/api/teeru/account", { credentials: "include" })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data?.error ?? "Unable to load your profile.");
        return data;
      })
      .then((data) => { const next = data?.account ?? null; setAccount(next); setName(next?.full_name ?? ""); setPhone(next?.phone ?? ""); setCity(next?.city ?? ""); })
      .catch((cause) => { setAccount(null); setError(cause instanceof Error ? cause.message : "Unable to load your profile."); })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAccount();
    setBookingsLoading(true);
    fetch(api + "/api/teeru/bookings", { credentials: "include", cache: "no-store" })
      .then(async (response) => { const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data?.error ?? "Unable to load bookings."); setBookings(Array.isArray(data?.bookings) ? data.bookings : []); })
      .catch(() => setBookings([]))
      .finally(() => setBookingsLoading(false));
  }, [api]);

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Customer space</p>
          <h1 className="mt-3 font-display text-5xl md:text-6xl">Your Teeru profile</h1>
          <p className="mt-4 max-w-2xl text-muted-foreground">Keep your details ready for bookings, discover a new salon, and make every visit count.</p>
        </div>
        <Link to="/salons" className="chip"><MapPin className="size-4" /> Discover salons</Link>
      </div>

      <section className="mt-12 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="surface p-7 md:p-9">
          <p className="eyebrow">Welcome back</p>
          <h2 className="mt-3 font-display text-3xl">{name || "Your next look starts here."}</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">Your customer account is used to manage appointments and rewards. We only show your account details to you.</p>
          <div className="mt-8 rounded-2xl border border-primary/30 bg-plum p-6">
            <div className="flex items-center justify-between"><div><p className="text-sm font-medium">Teeru Points</p><p className="mt-2 font-display text-4xl text-primary">{account?.credits ?? 0}</p></div><Crown className="size-7 text-primary" /></div>
            <Link to="/prive" className="mt-5 inline-flex items-center text-sm text-primary">View rewards <ChevronRight className="ml-1 size-4" /></Link>
          </div>
        </div>

        <form className="surface grid gap-5 p-7 md:p-9" onSubmit={async (event) => { event.preventDefault(); setSaved(false); setError(""); setSaving(true); try { const response = await fetch(api + "/api/teeru/account", { method: "PUT", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ fullName: name, phone, city }) }); const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data?.error ?? "Unable to save your profile."); setAccount(data.account ?? null); setSaved(true); } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to save your profile."); } finally { setSaving(false); } }}>
          {loading && <p className="text-sm text-muted-foreground" role="status">Loading your profile…</p>}
          {error && <div className="rounded-lg border border-destructive/40 px-4 py-3 text-sm text-destructive" role="alert"><p>{error}</p><div className="mt-3 flex flex-wrap gap-3"><button type="button" className="underline" onClick={loadAccount}>Try again</button><Link to="/customer/login" className="underline">Sign in again</Link></div></div>}
          <div><label className="text-sm font-medium" htmlFor="profile-name">Full name</label><input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary" /></div>
          <div><label className="text-sm font-medium" htmlFor="profile-phone">Phone number</label><input id="profile-phone" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Your phone number" type="tel" className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary" /></div>
          <div><label className="text-sm font-medium" htmlFor="profile-city">City</label><input id="profile-city" value={city} onChange={(event) => setCity(event.target.value)} placeholder="Your city" className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary" /></div>
          <div className="rounded-xl border border-border bg-muted/30 p-4"><p className="text-sm font-medium">Discovery location</p><p className="mt-1 text-xs text-muted-foreground">Use GPS or update your saved location for nearby salon suggestions.</p><Link to="/location" className="mt-3 inline-flex text-sm text-primary underline">Change location</Link></div>
          <div><label className="text-sm font-medium" htmlFor="profile-email">Account email</label><input id="profile-email" value={account?.email ?? "Sign in to load your email"} disabled className="mt-2 w-full rounded-xl border border-border bg-muted px-4 py-3 text-muted-foreground" /></div>
          <button type="submit" disabled={loading || saving} className="inline-flex w-fit rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Saving…" : "Save profile"}</button>
          {saved && <p className="text-sm text-primary" role="status">Profile details saved for this session.</p>}
        </form>
      </section>

      <section id="bookings" className="surface mt-8 p-7 md:p-9" aria-labelledby="bookings-heading">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><p className="eyebrow">Appointment history</p><h2 id="bookings-heading" className="mt-2 font-display text-3xl">Your bookings</h2><p className="mt-2 text-sm text-muted-foreground">Track requests and confirmed visits in one place.</p></div>
          <CalendarDays className="size-7 text-primary" />
        </div>
        {bookingsLoading ? <p className="mt-6 text-sm text-muted-foreground" role="status">Loading bookings…</p> : bookings.length === 0 ? <div className="mt-6 rounded-xl border border-border p-5"><p className="text-sm text-muted-foreground">You have no bookings yet.</p><Link to="/salons" className="mt-4 inline-flex text-sm text-primary">Find a salon <ChevronRight className="ml-1 size-4" /></Link></div> : <div className="mt-6 space-y-3">{bookings.map((booking) => <article key={booking.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border p-4"><div><p className="font-medium">{booking.serviceName}</p><p className="mt-1 text-xs text-muted-foreground">{booking.bookingDate} · {booking.bookingTime} · {booking.reference}</p></div><span className="rounded-full border border-primary/40 px-3 py-1 text-xs capitalize text-primary">{booking.status.replace("_", " ")}</span></article>)}</div>}
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <Link to="/salons" className="surface group p-6"><MapPin className="size-5 text-primary" /><h2 className="mt-5 font-display text-2xl">Find a salon</h2><p className="mt-2 text-sm text-muted-foreground">Compare locations, services, prices and ratings.</p><span className="mt-5 inline-flex text-sm text-primary">Explore <ChevronRight className="ml-1 size-4" /></span></Link>
        <Link to="/ai-preview" className="surface group p-6"><Sparkles className="size-5 text-primary" /><h2 className="mt-5 font-display text-2xl">Try AI hairstyle</h2><p className="mt-2 text-sm text-muted-foreground">Preview a style before you book an appointment.</p><span className="mt-5 inline-flex text-sm text-primary">Open preview <ChevronRight className="ml-1 size-4" /></span></Link>
        <Link to="/prive" className="surface group p-6"><CalendarCheck className="size-5 text-primary" /><h2 className="mt-5 font-display text-2xl">Your rewards</h2><p className="mt-2 text-sm text-muted-foreground">See your points and member benefits.</p><span className="mt-5 inline-flex text-sm text-primary">View points <ChevronRight className="ml-1 size-4" /></span></Link>
      </section>

      <Link to="/refer" className="surface mt-6 flex items-center justify-between gap-5 p-6"><div><p className="eyebrow">Invite friends</p><h2 className="mt-2 font-display text-2xl">Earn Teeru Points together</h2><p className="mt-2 text-sm text-muted-foreground">Share your referral code and unlock rewards after their first visit.</p></div><ChevronRight className="size-5 shrink-0 text-primary" /></Link>
    </main>
  );
}
