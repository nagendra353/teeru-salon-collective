import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LocationPicker, type CustomerLocation } from "@/components/location/LocationPicker";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/location")({ component: LocationSetup });

function LocationSetup() {
  const navigate = useNavigate();
  const saveDone = (location: CustomerLocation) =>
    navigate({ to: "/salons", search: { locality: location.label, category: undefined } });
  return (
    <main className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-2xl items-center px-5 py-12">
      <section className="surface w-full p-7 md:p-10">
        <Link
          to="/salons"
          className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground"
        >
          <ArrowLeft className="size-4" />
          Skip for now
        </Link>
        <p className="eyebrow">Personalise discovery</p>
        <h1 className="mt-3 font-display text-4xl">Find salons near you</h1>
        <p className="mt-3 text-muted-foreground">
          Your location is used only to show nearby salons. You can change or remove it anytime.
        </p>
        <LocationPicker onSaved={saveDone} onSkip={() => navigate({ to: "/salons" })} />
      </section>
    </main>
  );
}
