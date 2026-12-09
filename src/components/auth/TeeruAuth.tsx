import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";

type Props = { role: "customer" | "owner" | "admin"; mode?: "login" | "signup" };

export function RoleAuth({ role, mode = "login" }: Props) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isSignup = mode === "signup";

  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const apiBase = (import.meta.env.VITE_AUTH_API_URL as string | undefined) ?? "https://teeru-auth-api.gullapudinagendra.workers.dev";
      const response = await fetch(apiBase + (isSignup ? "/api/teeru/auth/signup" : "/api/teeru/auth/login"), {
        method: "POST", credentials: "include", headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password, ...(isSignup ? { name, role: role === "owner" ? "salon_owner" : role } : {}) }),
      });
      const raw = await response.text();
      console.log("RAW_AUTH_RESPONSE:", raw);
    let payload: { error?: string; details?: string; redirectTo?: string } = {};

    try {
      payload = JSON.parse(raw) as typeof payload;
    } catch {
      payload = {
        error: "The server returned an invalid response. Please try again.",
      };
    }
    setBusy(false);
    if (!response.ok) {
      if (isSignup) console.error("EXACT_SIGNUP_ERROR:", payload.details ?? payload.error, payload);
      return setError(payload.details ?? payload.error ?? "Authentication failed.");
    }
      navigate({ to: isSignup ? (role === "owner" ? "/owner/login" : "/customer/login") : (payload.redirectTo ?? (role === "owner" ? "/owner/pending" : role === "admin" ? "/admin/salons" : "/salons")) });
    } catch (err) {
      console.error("AUTH_REQUEST_ERROR:", err);
      setBusy(false);
      setError("Unable to reach the authentication service. Please try again.");
    }
  }

  return <section className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center px-5 py-12">
    <form onSubmit={submit} className="surface w-full space-y-5 p-7">
      <p className="eyebrow">{role} access</p>
      <h1 className="font-display text-4xl">{isSignup ? "Create your account" : "Sign in"}</h1>
      <p className="text-sm text-muted-foreground">{role === "admin" ? "Admin accounts are created by the Teeru team." : role === "owner" ? "Manage your salon bookings and branch." : "Book salons and manage your appointments."}</p>
      {isSignup && <input required value={name} onChange={e=>setName(e.target.value)} placeholder="Full name" className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm" />}
      <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address" className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm" />
      <input required minLength={12} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password (12+ characters)" className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm" />
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      <button disabled={busy} className="w-full rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground">{busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}</button>
      {role !== "admin" && <p className="text-center text-sm text-muted-foreground">{isSignup ? <>Already registered? <Link className="text-primary underline" to={role === "owner" ? "/owner/login" : "/customer/login"}>Sign in</Link></> : <>New here? <Link className="text-primary underline" to={role === "owner" ? "/owner/signup" : "/customer/signup"}>Create an account</Link></>}</p>}
    </form>
  </section>;
}
