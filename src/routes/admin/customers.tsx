import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/admin/customers")({ component: AdminCustomers });
function AdminCustomers() {
  return <main className="mx-auto max-w-6xl px-5 py-20"><p className="eyebrow">Admin</p><h1 className="mt-3 font-display text-5xl">Customers</h1><p className="mt-4 text-muted-foreground">Customer management will appear here as bookings and profiles are connected.</p></main>;
}
