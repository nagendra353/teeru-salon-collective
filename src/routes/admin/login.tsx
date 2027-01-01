import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { clientApiOrigin } from "@/lib/client-api";

export const Route = createFileRoute("/admin/login")({ component: AdminLogin });

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("gullapudinagendra@gmail.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      // Login and subsequent authorization checks must use the same origin so
      // the HttpOnly session cookie is available to /api/teeru/account.
      const api = clientApiOrigin();
      const response = await fetch(api + "/api/teeru/auth/login", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error ?? "Admin sign-in failed.");
      if (payload.account?.role !== "admin") throw new Error("This account is not configured for admin access.");
      navigate({ to: "/admin/dashboard" });
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to sign in."); } finally { setBusy(false); }
  }

  return <main className="min-h-[calc(100vh-8rem)] bg-background px-5 py-16">
    <section className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-border bg-card shadow-2xl lg:grid lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="flex flex-col justify-between bg-primary p-8 text-primary-foreground sm:p-12"><div><p className="text-xs font-semibold uppercase tracking-[0.3em]">Teeru control room</p><h1 className="mt-8 font-display text-4xl sm:text-5xl">Admin access</h1><p className="mt-5 max-w-sm text-sm leading-6 opacity-85">Review salon registrations, manage customer and owner accounts, and keep the marketplace safe.</p></div><div className="mt-12 space-y-3 text-sm opacity-90"><p>✓ Protected server-side role checks</p><p>✓ Approval decisions are recorded</p><p>✓ Customer data stays private</p></div></aside>
      <form onSubmit={submit} className="p-8 sm:p-12"><p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">Staff sign-in</p><h2 className="mt-3 font-display text-4xl">Welcome back</h2><p className="mt-3 text-sm text-muted-foreground">Use your Teeru administrator account. Admin accounts cannot be created from this page.</p>
        <div className="mt-8 space-y-5"><label className="block text-sm font-medium">Work email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3" /></label><label className="block text-sm font-medium">Password<input required minLength={12} type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3" /></label><label className="flex items-center gap-2 text-sm text-muted-foreground"><input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} /> Show password</label></div>
        {error && <p className="mt-5 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive" role="alert">{error}</p>}
        <button disabled={busy} className="mt-7 w-full rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground">{busy ? "Checking access…" : "Sign in to admin"}</button>
        <div className="mt-8 flex flex-wrap justify-between gap-3 text-sm"><Link to="/" className="text-muted-foreground underline">Back to Teeru</Link><Link to="/owner/login" className="text-muted-foreground underline">Salon owner login</Link></div>
      </form>
    </section>
  </main>;
}
