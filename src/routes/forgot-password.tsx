import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { clientApiOrigin } from "@/lib/client-api";

export const Route = createFileRoute("/forgot-password")({ component: ForgotPasswordPage });

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const api = clientApiOrigin();
  const [step, setStep] = useState<"email" | "code" | "password">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function requestCode(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const r = await fetch(api + "/api/teeru/auth/forgot-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Unable to send reset code.");
      setMessage("If an account exists for this email, a reset code has been sent.");
      setStep("code");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to send reset code.");
    } finally {
      setBusy(false);
    }
  }
  async function verifyCode(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!/^\d{6}$/.test(code)) return setError("Enter the 6-digit code from your email.");
    setStep("password");
  }
  async function resetPassword(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    if (password.length < 12 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError("Password must be 12+ characters with a letter and number.");
      setBusy(false);
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      setBusy(false);
      return;
    }
    try {
      const r = await fetch(api + "/api/teeru/auth/reset-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, code, password }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Unable to reset password.");
      setMessage("Password updated. Redirecting to sign in.");
      setCode("");
      setPassword("");
      setConfirm("");
      window.setTimeout(() => navigate({ to: "/login" }), 900);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to reset password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-xl items-center px-5 py-16">
      <section className="surface w-full p-7 md:p-10">
        <p className="eyebrow">Account recovery</p>
        <h1 className="mt-3 font-display text-4xl">Reset your password</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          We’ll send a one-time code to your account email. Codes expire shortly and can only be
          used once.
        </p>
        {step === "email" && (
          <form onSubmit={requestCode} className="mt-8 grid gap-4">
            <label className="text-sm font-medium">
              Email address
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3"
                placeholder="you@example.com"
              />
            </label>
            <button
              disabled={busy}
              className="rounded-full bg-primary px-5 py-3 text-sm text-primary-foreground"
            >
              {busy ? "Sending…" : "Send reset code"}
            </button>
          </form>
        )}
        {step === "code" && (
          <form onSubmit={verifyCode} className="mt-8 grid gap-4">
            <label className="text-sm font-medium">
              6-digit reset code
              <input
                required
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 tracking-[0.4em]"
                placeholder="000000"
              />
            </label>
            <button className="rounded-full bg-primary px-5 py-3 text-sm text-primary-foreground">
              Continue
            </button>
            <button
              type="button"
              onClick={() => setStep("email")}
              className="text-sm text-muted-foreground underline"
            >
              Use a different email
            </button>
          </form>
        )}
        {step === "password" && (
          <form onSubmit={resetPassword} className="mt-8 grid gap-4">
            <label className="text-sm font-medium">
              New password
              <div className="relative mt-2">
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 pr-12"
                />
                <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </div>
            </label>
            <label className="text-sm font-medium">
              Confirm new password
              <div className="relative mt-2">
                <input
                  required
                  type={showConfirm ? "text" : "password"}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 pr-12"
                />
                <button type="button" aria-label={showConfirm ? "Hide confirmation password" : "Show confirmation password"} onClick={() => setShowConfirm((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showConfirm ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </div>
            </label>
            <button
              disabled={busy}
              className="rounded-full bg-primary px-5 py-3 text-sm text-primary-foreground"
            >
              {busy ? "Updating…" : "Update password"}
            </button>
          </form>
        )}
        {error && (
          <p
            className="mt-5 rounded-xl border border-destructive/40 p-3 text-sm text-destructive"
            role="alert"
          >
            {error}
          </p>
        )}
        {message && (
          <p
            className="mt-5 rounded-xl border border-primary/30 p-3 text-sm text-primary"
            role="status"
          >
            {message}
          </p>
        )}
      </section>
    </main>
  );
}
