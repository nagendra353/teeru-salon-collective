import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { clientApiOrigin } from "@/lib/client-api";
import { CITY_OPTIONS } from "@/data/cities";

type Props = {
  role: "customer" | "owner" | "admin";
  mode?: "login" | "signup";
  forceSignup?: boolean;
};

export function RoleAuth({ role, mode = "login", forceSignup = false }: Props) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [salonName, setSalonName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  // Admin accounts must be provisioned by the platform, never through a public form.
  const adminLoginOnly = role === "admin";
  const [signupMode, setSignupMode] = useState(
    !adminLoginOnly && (forceSignup || mode === "signup"),
  );
  const isSignup = !adminLoginOnly && (forceSignup || signupMode);
  useEffect(() => setHydrated(true), []);
  const roleLabel =
    role === "owner" ? "Salon owner" : role === "admin" ? "Admin staff" : "Customer";
  const subtitle =
    role === "owner"
      ? "Create your owner account first, then complete your salon profile."
      : role === "admin"
        ? "Staff access only. Admin accounts are created by Teeru."
        : "Discover salons and book your next appointment.";

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    if (isSignup && password.length < 12) {
      setError("Password must be at least 12 characters.");
      setBusy(false);
      return;
    }
    if (isSignup && !/[A-Za-z]/.test(password)) {
      setError("Password must include a letter.");
      setBusy(false);
      return;
    }
    if (isSignup && !/[0-9]/.test(password)) {
      setError("Password must include a number.");
      setBusy(false);
      return;
    }
    if (isSignup && !/^\d{10}$/.test(phone.replace(/\D/g, ""))) {
      setError("Mobile number must contain 10 digits.");
      setBusy(false);
      return;
    }
    try {
      const authOrigin = clientApiOrigin();
      const response = await fetch(
        authOrigin + (isSignup ? "/api/teeru/auth/signup" : "/api/teeru/auth/login"),
        {
          method: "POST",
          credentials: "include",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            email,
            password,
            ...(isSignup
              ? {
                  name,
                  phone: phone.replace(/\D/g, ""),
                  city,
                  salonName,
                  role: role === "owner" ? "salon_owner" : role,
                }
              : {}),
          }),
        },
      );
      if (!(response.headers.get("content-type") ?? "").includes("application/json"))
        throw new Error(
          "The local API is unavailable. Start the API Worker on port 8788 and try again.",
        );
      const raw = await response.text();
      let payload: { error?: string; details?: string; redirectTo?: string } = {};
      try {
        payload = JSON.parse(raw) as typeof payload;
      } catch {
        payload = { error: "The server returned an invalid response. Please try again." };
      }
      if (!response.ok)
        return setError(payload.details ?? payload.error ?? "Email or password doesn't match.");
      try {
        localStorage.setItem("teeru_role", role === "owner" ? "salon_owner" : role);
        window.dispatchEvent(new Event("teeru:auth-changed"));
      } catch {
        /* ignore storage restrictions */
      }
      const destination =
        payload.redirectTo === "/customer" || payload.redirectTo === "/customer/login"
          ? "/salons"
          : payload.redirectTo === "/salon" || payload.redirectTo === "/owner/login"
            ? "/owner/pending"
            : (payload.redirectTo ??
              (role === "owner"
                ? "/owner/pending"
                : role === "admin"
                  ? "/admin/salons"
                  : "/salons"));
      if (isSignup && role === "customer")
        navigate({ to: "/salons", search: { locationPrompt: "1" } });
      else navigate({ to: isSignup && role === "owner" ? "/owner/onboarding" : destination });
    } catch {
      setError("Unable to reach the authentication service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-2xl items-center justify-center px-5 py-12">
      <form
        data-testid={forceSignup ? "customer-signup-form" : undefined}
        data-hydration-state={hydrated ? "ready" : "pending"}
        onSubmit={submit}
        className="w-full rounded-[2rem] border border-border border-t-8 border-t-primary bg-card px-6 py-12 shadow-xl sm:px-12"
      >
        <div className="mx-auto max-w-lg">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.28em] text-primary">
            {roleLabel} access
          </p>
          <h1 className="mt-3 text-center font-display text-4xl">
            {isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-2 text-center text-muted-foreground">{subtitle}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {isSignup && (
              <label htmlFor="full-name" className="text-sm font-medium">
                Full name
                <input
                  id="full-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1 w-full rounded-lg border border-border bg-background px-4 py-3 text-sm"
                />
              </label>
            )}
            <label
              className={isSignup ? "text-sm font-medium" : "text-sm font-medium sm:col-span-2"}
            >
              Email address
              <input
                id="email"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-lg border border-border bg-background px-4 py-3 text-sm"
              />
            </label>
            {isSignup && (
              <label htmlFor="phone" className="text-sm font-medium">
                Mobile number
                <input
                  id="phone"
                  required
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="mt-1 w-full rounded-lg border border-border bg-background px-4 py-3 text-sm"
                />
              </label>
            )}
            {isSignup && role === "customer" && (
              <label htmlFor="city" className="text-sm font-medium">
                City
                <select
                  id="city"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-4 py-3 text-sm"
                >
                  <option value="">Select your city</option>
                  {CITY_OPTIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {isSignup && role === "owner" && (
              <label className="text-sm font-medium sm:col-span-2">
                Salon name
                <input
                  required
                  value={salonName}
                  onChange={(e) => setSalonName(e.target.value)}
                  placeholder="Your salon name"
                  className="mt-1 w-full rounded-lg border border-border bg-background px-4 py-3 text-sm"
                />
              </label>
            )}
            <label htmlFor="password" className="text-sm font-medium sm:col-span-2">
              Password
              <div className="relative mt-1">
                <input
                  id="password"
                  required
                  minLength={12}
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="12+ characters, with a letter and number"
                  className="w-full rounded-lg border border-border bg-background px-4 py-3 pr-12 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted-foreground hover:text-primary"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </label>
            {!isSignup && (
              <Link
                className="text-right text-xs text-primary underline sm:col-span-2"
                to="/forgot-password"
              >
                Forgot password?
              </Link>
            )}
          </div>
          {error && (
            <p
              className="mt-5 rounded-lg border border-destructive/40 px-4 py-3 text-sm text-destructive"
              role="alert"
            >
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="mt-7 w-full rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
          >
            {busy ? "Please wait…" : isSignup ? "Create account" : "Log in"}
          </button>
          {role !== "admin" &&
            (isSignup ? (
              <p className="mt-5 text-center text-sm text-muted-foreground">
                Already registered?{" "}
                <button
                  type="button"
                  className="text-primary underline"
                  onClick={() => {
                    setSignupMode(false);
                    setError("");
                  }}
                >
                  Sign in
                </button>
              </p>
            ) : (
              <div className="mt-5 text-center">
                <p className="text-sm text-muted-foreground">New to Teeru?</p>
                <button
                  type="button"
                  className="mt-3 inline-flex rounded-full border border-primary px-5 py-2.5 text-sm text-primary hover:bg-primary/10"
                  onClick={() => {
                    setSignupMode(true);
                    setError("");
                  }}
                >
                  Create a new account
                </button>
              </div>
            ))}
        </div>
      </form>
    </section>
  );
}
