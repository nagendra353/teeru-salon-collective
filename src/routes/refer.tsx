import { createFileRoute } from "@tanstack/react-router";
import { Bell, Gift, MapPin, Share2, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export const Route = createFileRoute("/refer")({ component: ReferPage });

function ReferPage() {
  const api = (import.meta.env.VITE_AUTH_API_URL as string | undefined) ?? "https://teeru-auth-api.gullapudinagendra.workers.dev";
  const [email, setEmail] = useState("");
  const [shared, setShared] = useState(false);
  const [nearby, setNearby] = useState(false);
  const [notice, setNotice] = useState("");
  const code = useMemo(() => "TEERU" + (email ? email.split("@")[0].replace(/[^a-z0-9]/gi, "").slice(0, 6).toUpperCase() : "FRIEND"), [email]);
  const link = "https://teeru-salon-collective.gullapudinagendra.workers.dev/customer?ref=" + code;

  useEffect(() => {
    fetch(api + "/api/teeru/account", { credentials: "include" }).then(async (r) => r.ok ? r.json() : null).then((d) => setEmail(d?.account?.email ?? "")).catch(() => {});
  }, [api]);

  async function share() {
    const text = "Join me on Teeru and discover great salons in Hyderabad. Use my referral code " + code + ".";
    if (navigator.share) await navigator.share({ title: "Join Teeru", text, url: link });
    else { await navigator.clipboard?.writeText(link); setShared(true); }
  }

  async function enableNearby() {
    if (!("Notification" in window)) { setNotice("This browser does not support notifications."); return; }
    const permission = await Notification.requestPermission();
    if (permission !== "granted") { setNotice("Nearby messages stay off until you allow notifications."); return; }
    setNearby(true); setNotice("Nearby salon alerts are enabled for this device.");
    if ("geolocation" in navigator) navigator.geolocation.getCurrentPosition(() => {}, () => {});
  }

  return <main className="mx-auto max-w-5xl px-5 py-14 md:px-8 md:py-20">
    <p className="eyebrow">Teeru referrals</p>
    <h1 className="mt-3 font-display text-5xl md:text-6xl">Share the good look.</h1>
    <p className="mt-5 max-w-2xl text-lg text-muted-foreground">Invite a friend to Teeru. When they complete their first eligible salon visit, you both receive Teeru Points.</p>

    <section className="mt-10 grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
      <div className="surface p-7 md:p-9">
        <div className="flex items-center gap-3"><Gift className="size-6 text-primary" /><p className="eyebrow">Your referral reward</p></div>
        <h2 className="mt-4 font-display text-3xl">100 points for you + 100 for your friend</h2>
        <p className="mt-3 text-sm text-muted-foreground">Points are credited after the referred customer completes their first appointment. One reward per new customer.</p>
        <div className="mt-7 rounded-2xl border border-primary/30 bg-plum p-5"><p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Your code</p><p className="mt-2 font-display text-3xl text-primary">{code}</p><p className="mt-2 break-all text-xs text-muted-foreground">{link}</p></div>
        <button onClick={() => void share()} className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground"><Share2 className="size-4" /> Share referral</button>
        {shared && <p className="mt-3 text-sm text-primary">Referral link copied.</p>}
      </div>
      <div className="surface p-7 md:p-9">
        <Users className="size-6 text-primary" />
        <h2 className="mt-5 font-display text-2xl">How it works</h2>
        <ol className="mt-5 space-y-4 text-sm text-muted-foreground"><li><b className="text-foreground">1.</b> Share your code.</li><li><b className="text-foreground">2.</b> Your friend creates a customer account.</li><li><b className="text-foreground">3.</b> They book and complete their first visit.</li><li><b className="text-foreground">4.</b> Points appear in both accounts.</li></ol>
      </div>
    </section>

    <section className="surface mt-6 p-7 md:p-9">
      <div className="flex items-start gap-4"><MapPin className="mt-1 size-6 text-primary" /><div><p className="eyebrow">When customers pass by</p><h2 className="mt-3 font-display text-3xl">Nearby salon messages</h2><p className="mt-3 max-w-2xl text-sm text-muted-foreground">Allow Teeru to send an optional message when you are near participating salons, such as “You’re near Root & Ritual — today’s haircut slots are open.” Location is used only after permission and can be turned off in browser settings.</p><button onClick={() => void enableNearby()} disabled={nearby} className="mt-5 inline-flex items-center gap-2 rounded-full border border-primary px-5 py-3 text-sm text-primary disabled:opacity-60"><Bell className="size-4" /> {nearby ? "Nearby alerts enabled" : "Enable nearby alerts"}</button>{notice && <p className="mt-3 text-sm text-primary">{notice}</p>}</div></div>
    </section>
  </main>;
}
