import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, Home, Users, ArrowRight, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/admin/dashboard")({ component: AdminDashboard });

function AdminDashboard() {
  const cards = [
    { title: "Admin operations", description: "Review salons, account lists, decisions and audit details.", to: "/admin/operations", icon: ShieldCheck, accent: "Protected workspace" },
    { title: "Salon approvals", description: "Review pending salons and manage approval decisions.", to: "/admin/salons", icon: Building2, accent: "Pending reviews" },
    { title: "Customers", description: "View registered customer accounts and account activity.", to: "/admin/customers", icon: Users, accent: "User directory" },
    { title: "Home page", description: "Return to the public Teeru experience.", to: "/", icon: Home, accent: "Public site" },
  ];
  return <main className="mx-auto max-w-7xl px-5 py-16 md:px-8">
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div><p className="eyebrow">Teeru administration</p><h1 className="mt-3 font-display text-5xl">Admin dashboard</h1><p className="mt-4 max-w-xl text-muted-foreground">Manage salon approvals, customer access, and the public Teeru experience from one place.</p></div>
      <Link to="/" className="chip"><Home className="size-4" /> View home</Link>
    </div>
    <div className="mt-12 grid gap-6 md:grid-cols-3">{cards.map(({title,description,to,icon:Icon,accent}) =>
      <Link key={to} to={to} className="surface group p-7 transition-colors hover:border-primary/60">
        <div className="flex items-center justify-between"><span className="rounded-full bg-primary/15 p-3 text-primary"><Icon className="size-6" /></span><ArrowRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1" /></div>
        <p className="mt-8 text-xs uppercase tracking-[0.2em] text-primary">{accent}</p><h2 className="mt-2 font-display text-3xl">{title}</h2><p className="mt-3 text-sm text-muted-foreground">{description}</p>
      </Link>)}</div>
    <section className="surface mt-8 p-7"><h2 className="font-display text-2xl">Admin workflow</h2><div className="mt-5 grid gap-4 text-sm text-muted-foreground md:grid-cols-3"><p><strong className="text-foreground">1. Review</strong><br/>Open Salon approvals and inspect submissions.</p><p><strong className="text-foreground">2. Decide</strong><br/>Approve eligible salons or reject with a reason.</p><p><strong className="text-foreground">3. Monitor</strong><br/>Use Customers to review registered accounts.</p></div></section>
  </main>;
}
