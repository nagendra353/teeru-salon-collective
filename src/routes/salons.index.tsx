import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Clock, MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CATEGORIES, LOCALITIES, images } from "@/data/teeru";
import { salonMapsUrl } from "@/lib/maps";
import { LocationPicker, type CustomerLocation } from "@/components/location/LocationPicker";
import { clientApiOrigin } from "@/lib/client-api";
import { ServiceFirstHero } from "./index";

type Search = { locality?: string; category?: string; locationPrompt?: string };
type Hour = { day: string; is_open: number; opens_at?: string | null; closes_at?: string | null };
type Staff = { name: string; role?: string | null };
type Service = { name?: string; price_minor?: number };
type Salon = {
  id: string;
  name: string;
  city?: string | null;
  locality?: string | null;
  pin_code?: string | null;
  address?: string | null;
  contact_phone?: string | null;
  hours?: Hour[];
  staff?: Staff[];
  services?: Service[];
  rating?: number | null;
  type?: string | null;
  distanceKm?: number;
};

export const Route = createFileRoute("/salons/")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    locality: typeof s.locality === "string" ? s.locality : undefined,
    category: typeof s.category === "string" ? s.category : undefined,
    locationPrompt: typeof s.locationPrompt === "string" ? s.locationPrompt : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Find a verified salon near you - TEERU" },
      { name: "description", content: "Find and book verified salons near you." },
    ],
  }),
  component: Salons,
});

function Salons() {
  const apiOrigin = clientApiOrigin();
  const { locality, category, locationPrompt } = Route.useSearch();
  const navigate = useNavigate({ from: "/salons/" });
  const [query, setQuery] = useState("");
  const [audience, setAudience] = useState("Everyone");
  const [rating, setRating] = useState(0);
  const [price, setPrice] = useState(10000);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [salons, setSalons] = useState<Salon[]>([]);
  const [loading, setLoading] = useState(true);
  const [accountLoading, setAccountLoading] = useState(true);
  const [locationMissing, setLocationMissing] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const promptRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!promptOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePrompt(true);
        return;
      }
      if (event.key !== "Tab" || !promptRef.current) return;
      const focusable = Array.from(
        promptRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const first = promptRef.current?.querySelector<HTMLElement>("button, input");
    first?.focus();
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [promptOpen]);
  useEffect(() => {
    let active = true;
    fetch(`${apiOrigin}/api/teeru/salons`)
      .then((r) => (r.ok ? r.json() : { salons: [] }))
      .then((d: { salons?: Salon[] }) => {
        if (active) setSalons(Array.isArray(d.salons) ? d.salons : []);
      })
      .catch(() => {
        if (active) setSalons([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    let active = true;
    fetch(`${apiOrigin}/api/teeru/account`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then(async (d) => {
        const account = d?.account;
        const missing = Boolean(account && (!account.location_lat || !account.location_lng));
        if (active) {
          setLocationMissing(missing);
          setAccountLoading(false);
          const dismissed = sessionStorage.getItem("teeru_location_prompt_dismissed") === "1";
          setSkipped(dismissed);
          if (missing && !dismissed && (locationPrompt === "1" || account)) setPromptOpen(true);
        }
        if (!account?.location_lat || !account?.location_lng) return;
        const response = await fetch(
          `${apiOrigin}/api/teeru/salons/nearby?lat=${account.location_lat}&lng=${account.location_lng}&radiusKm=5`,
          { credentials: "include" },
        );
        const contentType = response.headers.get("content-type") ?? "";
        if (!response.ok || !contentType.includes("application/json")) return;
        const nearby = await response.json();
        // An empty nearby radius must not erase the generic approved-salon directory.
        // Keep the normal list visible and let the UI explain that no nearby matches exist.
        if (active && Array.isArray(nearby?.salons) && nearby.salons.length > 0) {
          setSalons(nearby.salons);
        }
      })
      .catch(() => {
        if (active) setAccountLoading(false);
      });
    return () => {
      active = false;
    };
  }, [locationPrompt]);
  const closePrompt = (dismiss = false) => {
    if (dismiss) {
      sessionStorage.setItem("teeru_location_prompt_dismissed", "1");
      setSkipped(true);
    }
    setPromptOpen(false);
    if (locationPrompt) navigate({ search: (prev) => ({ ...prev, locationPrompt: undefined }) });
  };
  const handleLocationSaved = (location: CustomerLocation) => {
    sessionStorage.removeItem("teeru_location_prompt_dismissed");
    setLocationMissing(false);
    closePrompt();
    navigate({
      search: (prev) => ({ ...prev, locality: location.label, locationPrompt: undefined }),
    });
    window.location.reload();
  };
  const setSearch = (next: Search) => navigate({ search: (prev) => ({ ...prev, ...next }) });
  const normalize = (value: unknown) =>
    String(value ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  const filtered = useMemo(
    () =>
      salons.filter((s) => {
        const text = `${s.name} ${s.locality ?? ""} ${s.city ?? ""}`.toLowerCase();
        const services = s.services ?? [];
        const prices = services.map((x) => Number(x.price_minor ?? 0) / 100).filter(Boolean);
        const salonLocality = s.locality ?? s.city ?? s.address ?? "";
        return (
          (!locality || normalize(salonLocality) === normalize(locality)) &&
          (!category ||
            services.some(
              (x) =>
                normalize(x.name).includes(normalize(category)) ||
                normalize(category).includes(normalize(x.name)),
            )) &&
          (audience === "Everyone" ||
            !s.type ||
            normalize(s.type) === normalize(audience) ||
            normalize(s.type) === "unisex") &&
          (!query || text.includes(query.toLowerCase())) &&
          (!rating || !s.rating || Number(s.rating) >= rating) &&
          (price === 10000 || !prices.length || Math.min(...prices) <= price)
        );
      }),
    [salons, locality, category, audience, query, rating, price],
  );
  const clear = () => {
    setQuery("");
    setAudience("Everyone");
    setRating(0);
    setPrice(10000);
    setSearch({ locality: undefined, category: undefined });
  };
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-5 md:px-8 md:py-7">
      <ServiceFirstHero />
      {promptOpen && !accountLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4 backdrop-blur-sm">
          <section
            ref={promptRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="location-prompt-title"
            className="surface w-full max-w-md p-7 shadow-2xl"
          >
            <p className="eyebrow">Personalise discovery</p>
            <h2 id="location-prompt-title" className="mt-3 font-display text-3xl">
              Find salons near you
            </h2>
            <p className="mt-3 text-muted-foreground">
              Your location is used only to show nearby salons. You can change or remove it anytime.
            </p>
            <LocationPicker onSaved={handleLocationSaved} onSkip={() => closePrompt(true)} />
          </section>
        </div>
      )}
      {skipped && locationMissing && (
        <div className="surface mb-5 flex flex-wrap items-center justify-between gap-3 border-primary/30 p-4">
          <p className="text-sm text-muted-foreground">Set your location to see salons near you.</p>
          <button
            className="chip"
            onClick={() => {
              setSkipped(false);
              setPromptOpen(true);
            }}
          >
            Set location
          </button>
        </div>
      )}
      <p className="eyebrow">Discover</p>
      <h1 className="mt-2 text-4xl md:text-5xl">Find a salon near you</h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        Compare verified salons and book an available slot in a few clicks.
      </p>
      <div>
        <section className="surface mt-5 space-y-4 p-4 md:p-5" aria-label="Salon filters">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-lg">Search salons</h2>
            <button className="text-xs text-primary hover:underline" onClick={clear}>
              Clear all
            </button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Search">
              <Input
                placeholder="Salon name or locality"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </Field>
            <Select
              label="Locality"
              value={locality ?? ""}
              onChange={(v) => setSearch({ locality: v || undefined })}
              options={LOCALITIES.map((v) => [v, v])}
            />
          </div>
          <div className="border-t border-border pt-4">
            <button
              type="button"
              className="flex min-h-11 w-full items-center justify-between rounded-lg border border-border px-4 py-3 text-left text-sm font-medium hover:border-primary"
              aria-expanded={filtersOpen}
              aria-controls="secondary-salon-filters"
              onClick={() => setFiltersOpen((open) => !open)}
            >
              <span>
                More filters
                {[
                  category,
                  audience !== "Everyone" ? audience : "",
                  rating,
                  price !== 10000 ? price : "",
                ].filter(Boolean).length
                  ? ` · ${[category, audience !== "Everyone" ? audience : "", rating, price !== 10000 ? price : ""].filter(Boolean).length} applied`
                  : ""}
              </span>
              <span aria-hidden="true">{filtersOpen ? "⌃" : "⌄"}</span>
            </button>
            {filtersOpen && (
              <div
                id="secondary-salon-filters"
                className="mt-4 grid gap-4 border-t border-border pt-4 md:grid-cols-3"
              >
                <Select
                  label="Service"
                  value={category ?? ""}
                  onChange={(v) => setSearch({ category: v || undefined })}
                  options={CATEGORIES.map((v) => [v, v])}
                />
                <Select
                  label="Audience"
                  value={audience === "Everyone" ? "" : audience}
                  onChange={(v) => setAudience(v || "Everyone")}
                  options={[
                    ["Men", "Men"],
                    ["Women", "Women"],
                    ["Unisex", "Unisex"],
                  ]}
                />
                <Select
                  label="Minimum rating"
                  value={rating ? String(rating) : ""}
                  onChange={(v) => setRating(Number(v) || 0)}
                  options={[
                    ["4.5", "4.5+"],
                    ["4.7", "4.7+"],
                    ["4.8", "4.8+"],
                  ]}
                />
                <Select
                  label="Starting price"
                  value={price === 10000 ? "" : String(price)}
                  onChange={(v) => setPrice(Number(v) || 10000)}
                  options={[
                    ["500", "Up to ₹500"],
                    ["1000", "Up to ₹1,000"],
                    ["2000", "Up to ₹2,000"],
                  ]}
                />
              </div>
            )}
          </div>
          {/* Secondary filters stay collapsed until the customer asks for them. */}
          {filtersOpen && (false as boolean) && (
            <div className="grid gap-4 border-t border-border pt-5 md:grid-cols-3">
              <Select
                label="Audience"
                value={audience === "Everyone" ? "" : audience}
                onChange={(v) => setAudience(v || "Everyone")}
                options={[
                  ["Men", "Men"],
                  ["Women", "Women"],
                  ["Unisex", "Unisex"],
                ]}
              />
              <Select
                label="Minimum rating"
                value={rating ? String(rating) : ""}
                onChange={(v) => setRating(Number(v) || 0)}
                options={[
                  ["4.5", "4.5+"],
                  ["4.7", "4.7+"],
                  ["4.8", "4.8+"],
                ]}
              />
              <Select
                label="Starting price"
                value={price === 10000 ? "" : String(price)}
                onChange={(v) => setPrice(Number(v) || 10000)}
                options={[
                  ["500", "Up to ₹500"],
                  ["1000", "Up to ₹1,000"],
                  ["2000", "Up to ₹2,000"],
                ]}
              />
            </div>
          )}
        </section>
        <section aria-labelledby="verified-salons">
          <div className="mb-3">
            <p className="eyebrow">Live directory</p>
            <h2 id="verified-salons" className="mt-1 text-2xl">
              Verified salons
            </h2>
          </div>
          {loading ? (
            <div className="surface p-6 text-sm text-muted-foreground">
              Loading verified salons.
            </div>
          ) : filtered.length ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {filtered.map((s) => (
                <SalonCard key={s.id} salon={s} />
              ))}
            </div>
          ) : (
            <div className="surface p-10 text-center">
              <p className="font-display text-2xl">No verified salons match</p>
              <button className="chip mt-4" onClick={clear}>
                Clear filters
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <div className="mt-2">{children}</div>
    </label>
  );
}
function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[][];
}) {
  return (
    <Field label={label}>
      <select
        className="w-full rounded-lg border border-border bg-background px-3 py-3"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Any {label.toLowerCase()}</option>
        {options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </Field>
  );
}
function ChipGroup({
  label,
  value,
  options,
  labels,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  labels?: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((v, i) => (
          <button
            type="button"
            key={v}
            className="chip"
            data-active={value === v}
            aria-pressed={value === v}
            onClick={() => onChange(v)}
          >
            {labels?.[i] ?? v}
          </button>
        ))}
      </div>
    </div>
  );
}
function SalonCard({ salon }: { salon: Salon }) {
  const hours = (salon.hours ?? []).filter((h) => h.is_open && h.opens_at && h.closes_at);
  const hoursLabel = hours[0] ? `${hours[0].opens_at}-${hours[0].closes_at}` : "Hours on details";
  return (
    <article className="surface group flex flex-col overflow-hidden transition-transform hover:-translate-y-1">
      <div className="relative aspect-[16/8] overflow-hidden">
        <img
          src={images.salon2}
          alt={`${salon.name} salon interior`}
          loading="lazy"
          className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-background/80 px-2.5 py-1 text-xs backdrop-blur">
          <Star className="size-3.5 fill-primary text-primary" /> Verified
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-xl font-medium">{salon.name}</h3>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <MapPin className="size-3.5" />
            {salon.locality || salon.city || "Hyderabad"}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5" />
            {hoursLabel}
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button asChild variant="line">
            <Link to="/salons/$salonId" params={{ salonId: salon.id }}>
              Details
            </Link>
          </Button>
          <Button asChild variant="gold">
            <Link to="/book/$salonId" params={{ salonId: salon.id }}>
              Book now
            </Link>
          </Button>
        </div>
        <a
          className="mt-2 inline-flex items-center justify-center gap-2 text-xs text-primary underline-offset-4 hover:underline"
          href={salonMapsUrl([
            salon.name,
            salon.address,
            salon.locality,
            salon.city,
            salon.pin_code,
          ])}
          target="_blank"
          rel="noreferrer"
        >
          <MapPin className="size-3.5" /> Get directions
        </a>
      </div>
    </article>
  );
}
