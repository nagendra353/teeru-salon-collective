import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Building2, UserRound } from "lucide-react";
import { RoleAuth } from "@/components/auth/TeeruAuth";

export const Route = createFileRoute("/login")({ component: LoginChooser });

function LoginChooser() {
  const [role, setRole] = useState<"customer" | "owner" | null>(null);
  const [mode, setMode] = useState<"login" | "signup">("login");
  if (role) return <div><button onClick={() => setRole(null)} className="mx-auto mt-6 block text-sm text-muted-foreground underline">Choose a different role</button><div className="mx-auto flex max-w-sm justify-center gap-2 pt-5"><button onClick={() => setMode("login")} className={mode === "login" ? "rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground" : "rounded-full border border-border px-5 py-2 text-sm"}>Log in</button><button onClick={() => setMode("signup")} className={mode === "signup" ? "rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground" : "rounded-full border border-border px-5 py-2 text-sm"}>Create account</button></div><RoleAuth role={role} mode={mode} /></div>;

  return <main className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-4xl items-center justify-center px-5 py-16"><section className="w-full text-center"><p className="eyebrow">Welcome to Teeru</p><h1 className="mt-4 font-display text-5xl md:text-6xl">How will you use Teeru?</h1><p className="mx-auto mt-5 max-w-xl text-muted-foreground">Choose your account type first. We will show only the fields required for that role.</p><div className="mt-10 grid gap-5 md:grid-cols-2"><button onClick={() => { setRole("customer"); setMode("login"); }} className="surface group p-8 text-left transition hover:-translate-y-1 hover:border-primary"><UserRound className="size-8 text-primary" /><h2 className="mt-7 font-display text-3xl">I’m a customer</h2><p className="mt-3 text-sm text-muted-foreground">Discover salons, book appointments, try AI hairstyles and earn Teeru Points.</p><span className="mt-7 inline-block text-sm text-primary">Continue as customer →</span></button><button onClick={() => { setRole("owner"); setMode("login"); }} className="surface group p-8 text-left transition hover:-translate-y-1 hover:border-primary"><Building2 className="size-8 text-primary" /><h2 className="mt-7 font-display text-3xl">I’m a salon owner</h2><p className="mt-3 text-sm text-muted-foreground">Register your salon, manage services and respond to booking requests.</p><span className="mt-7 inline-block text-sm text-primary">Continue as salon owner →</span></button></div></section></main>;
}
