import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";

type Props = { role: "customer" | "owner" | "admin"; mode?: "login" | "signup" };

export function RoleAuth({ role, mode = "login" }: Props) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isSignup = mode === "signup";

  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch(isSignup ? "/api/teeru/auth/signup" : "/api/teeru/auth/login", {
        method: "POST", credentials: "include", headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password, ...(isSignup ? { name, requestedRole: role } : {}) }),
      });
      const raw = await response.text();
      let payload: { error?: string } = {};
      try { payload = JSON.parse(raw) as { error?: string }; } catch { /* non-JSON worker response */ }
      if (!response.ok) return setError(payload.error ?? ("Request failed (" + response.status + "). Please try again."));
      if (!raw) return setError("The server returned an empty response. Please try again.");
      navigate({ to: role === "owner" ? "/owner/dashboard" : role === "admin" ? "/admin/dashboard" : "/profile" });
    } catch {
      setError("We could not reach Teeru. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center px-5 py-12">
    <form onSubmit={submit} className="surface w-full space-y-5 p-7">
      <p className="eyebrow">{role} access</p>
      <h1 className="font-display text-4xl">{isSignup ? "Create your account" : "Sign in"}</h1>
      <p className="text-sm text-muted-foreground">{role === "admin" ? "Admin accounts are created by the Teeru team." : role === "owner" ? "Manage your salon bookings and branch." : "Book salons and manage your appointments."}</p>
      {isSignup && <input required value={name} onChange={e=>setName(e.target.value)} placeholder="Full name" className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm" />}
      <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address" className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm" />
      <div className="relative"><input required minLength={8} pattern="(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}" type={showPassword ? "text" : "password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password (8+ chars: letter, number, symbol)" className="w-full rounded-lg border border-border bg-background px-4 py-3 pr-12 text-sm" /><button type="button" onClick={()=>setShowPassword(value=>!value)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{showPassword ? "Hide" : "Show"}</button></div>
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      <button disabled={busy} className="w-full rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground">{busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}</button>
      {role !== "admin" && <p className="text-center text-sm text-muted-foreground">{isSignup ? <>Already registered? <Link className="text-primary underline" to={role === "owner" ? "/owner/login" : "/customer/login"}>Sign in</Link></> : <>New here? <Link className="text-primary underline" to={role === "owner" ? "/owner/signup" : "/customer/signup"}>Create an account</Link></>}</p>}
    </form>
  </section>;
}
