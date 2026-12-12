import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Building2, UserRound } from "lucide-react";
import { RoleAuth } from "@/components/auth/TeeruAuth";

export const Route = createFileRoute("/login")({ component: LoginChooser });

function LoginChooser() {
  const [role, setRole] = useState<"customer" | "owner" | null>(null);
  if (role) return <div><button onClick={() => setRole(null)} className="mx-auto mt-6 block text-sm text-muted-foreground underline">Choose a different role</button><RoleAuth role={role} /></div>;

  return <main className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-4xl items-center justify-center px-5 py-16">
    <section className="w-full text-center">
      <p className="eyebrow">Welcome to Teeru</p>
      <h1 className="mt-4 font-display text-5xl md:text-6xl">How will you use Teeru?</h1>
      <p className="mx-auto mt-5 max-w-xl text-muted-foreground">Choose your account type to continue to the right login and signup experience.</p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <button onClick={() => setRole("customer")} className="surface group p-8 text-left transition hover:-translate-y-1 hover:border-primary"><UserRound className="size-8 text-primary" /><h2 className="mt-7 font-display text-3xl">I’m a customer</h2><p className="mt-3 text-sm text-muted-foreground">Discover salons, book appointments, try AI hairstyles and earn Teeru Points.</p><span className="mt-7 inline-block text-sm text-primary">Continue as customer →</span></button>
        <button onClick={() => setRole("owner")} className="surface group p-8 text-left transition hover:-translate-y-1 hover:border-primary"><Building2 className="size-8 text-primary" /><h2 className="mt-7 font-display text-3xl">I’m a salon owner</h2><p className="mt-3 text-sm text-muted-foreground">Register your salon, manage services and respond to booking requests.</p><span className="mt-7 inline-block text-sm text-primary">Continue as salon owner →</span></button>
      </div>
    </section>
  </main>;
}
