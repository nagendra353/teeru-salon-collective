import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/admin/salons")({ component: AdminSalons });
function AdminSalons(){ return <main className="mx-auto max-w-3xl px-5 py-24"><h1 className="text-4xl">Admin salons</h1><p className="mt-4 text-muted-foreground">Coming in Phase 4.</p></main>; }
