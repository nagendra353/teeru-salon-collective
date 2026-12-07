import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/salons/")({ component: Salons });
function Salons(){ return <main className="mx-auto max-w-3xl px-5 py-24"><h1 className="text-4xl">Salons</h1><p className="mt-4 text-muted-foreground">Coming in Phase 5.</p></main>; }
