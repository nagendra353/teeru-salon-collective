import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, MapPin, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { DemoBadge } from "@/components/site/Reveal";
import { formatINR, getSalon, images } from "@/data/teeru";
import { salonMapsUrl } from "@/lib/maps";

export const Route = createFileRoute("/salons/$salonId")({
  loader: ({ params }) => getSalon(params.salonId) ?? null,
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData ? `${loaderData.name}, ${loaderData.locality} - TEERU` : "Salon - TEERU",
      },
      { name: "description", content: loaderData?.blurb ?? "Salon details" },
      {
        property: "og:title",
        content: loaderData ? `${loaderData.name} - TEERU` : "Salon - TEERU",
      },
      { property: "og:description", content: loaderData?.blurb ?? "Salon details" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Detail,
});

type LiveHour = {
  day: string;
  is_open: number;
  opens_at?: string | null;
  closes_at?: string | null;
};
type LiveSalon = {
  branch_id?: string | null;
  id: string;
  name: string;
  city?: string | null;
  locality?: string | null;
  pin_code?: string | null;
  address?: string | null;
  contact_phone?: string | null;
  hours?: LiveHour[];
  staff?: { name: string; role?: string | null }[];
  holidays?: string[];
  services?: { name: string; price_minor?: number; duration_minutes?: number }[];
};

function LiveSalonDetail({ salonId }: { salonId: string }) {
  const [salon, setSalon] = useState<LiveSalon | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    fetch("/api/teeru/salons")
      .then((r) => (r.ok ? r.json() : { salons: [] }))
      .then((data: { salons?: LiveSalon[] }) => {
        const found = (data.salons ?? []).find((item) => item.id === salonId);
        if (active) setSalon(found ?? null);
      })
      .catch(() => {
        if (active) setSalon(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [salonId]);
  if (loading)
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <div className="surface p-8 text-center text-muted-foreground">Loading salon details.</div>
      </div>
    );
  if (!salon)
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <div className="surface p-8 text-center">
          <h1 className="text-3xl">Salon details unavailable</h1>
          <p className="mt-2 text-muted-foreground">
            This approved salon may have been updated. Return to the directory and try again.
          </p>
          <Button asChild variant="gold" className="mt-6">
            <Link to="/salons">Back to salons</Link>
          </Button>
        </div>
      </div>
    );
  const openHours = (salon.hours ?? []).filter((h) => h.is_open && h.opens_at && h.closes_at);
  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-5 md:px-8 md:py-10 lg:pb-10">
      <div className="grid gap-3 md:grid-cols-3">
        <img
          src={images.salon2}
          alt={salon.name + " interior"}
          className="aspect-[4/3] w-full rounded-2xl border border-border object-cover md:col-span-2 md:row-span-2 md:aspect-auto md:h-full"
        />
        <img
          src={images.salon1}
          alt="Salon detail"
          className="hidden aspect-[4/3] w-full rounded-2xl border border-border object-cover md:block"
        />
        <img
          src={images.salon3}
          alt="Salon detail"
          className="hidden aspect-[4/3] w-full rounded-2xl border border-border object-cover md:block"
        />
      </div>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <DemoBadge>Approved salon</DemoBadge>
          <h1 className="mt-3 text-4xl sm:text-5xl">{salon.name}</h1>
          <p className="mt-3 text-muted-foreground">
            A live TEERU salon listing approved for customer bookings.
          </p>
          <p className="mt-3 text-xs uppercase tracking-[0.18em] text-primary">
            Verified listing � Book directly on TEERU
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="size-4" />
              {salon.address ?? salon.city ?? "Hyderabad"}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="size-4" />
              {openHours[0]
                ? openHours[0].opens_at + "-" + openHours[0].closes_at
                : "Hours available below"}
            </span>
          </div>
          <a
            className="mt-4 inline-flex items-center gap-2 text-sm text-primary underline-offset-4 hover:underline"
            href={salonMapsUrl([
              salon.name,
              salon.address,
              salon.locality,
              salon.city,
              salon.pin_code,
            ])}
            target="_blank"
            rel="noreferrer"
            aria-label={`Get directions to ${salon.name}`}
          >
            <MapPin className="size-4" /> Get directions
          </a>
          <h2 className="mt-10 text-3xl">Services</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Choose a service to continue to available appointment times.
          </p>
          <ul className="mt-4 divide-y divide-border">
            {(salon.services ?? []).length ? (
              salon.services!.map((service, i) => (
                <li
                  key={service.name + i}
                  className="flex flex-col items-start justify-between gap-3 py-4 text-sm sm:flex-row sm:items-center"
                >
                  <span>
                    <span className="font-medium">{service.name}</span>
                    <span className="ml-2 text-xs text-muted-foreground">
                      {service.duration_minutes ?? 30} min
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-3">
                    <span className="text-primary">
                      {service.price_minor
                        ? "?" + Math.round(service.price_minor / 100)
                        : "Price on request"}
                    </span>
                    <Button asChild size="sm" variant="line" className="min-h-11 sm:min-h-9">
                      <Link
                        to="/book/$salonId"
                        params={{ salonId: salon.id }}
                        search={{ service: service.name }}
                      >
                        Book
                      </Link>
                    </Button>
                  </span>
                </li>
              ))
            ) : (
              <li className="py-3 text-sm text-muted-foreground">Services coming soon</li>
            )}
          </ul>
          <details className="mt-10 border-t border-border pt-5">
            <summary className="cursor-pointer text-3xl marker:text-primary">Opening hours</summary>
            <ul className="mt-4 divide-y divide-border">
              {openHours.length ? (
                openHours.map((h) => (
                  <li key={h.day} className="flex items-center justify-between py-3 text-sm">
                    <span>{h.day}</span>
                    <span className="text-muted-foreground">
                      {h.opens_at}-{h.closes_at}
                    </span>
                  </li>
                ))
              ) : (
                <li className="py-3 text-sm text-muted-foreground">Hours not provided</li>
              )}
            </ul>
          </details>
          {salon.holidays?.length ? (
            <>
              <h2 className="mt-10 text-3xl">Holidays</h2>
              <p className="mt-4 text-sm text-muted-foreground">{salon.holidays.join(", ")}</p>
            </>
          ) : null}
        </div>
        <aside className="surface h-fit p-6 lg:sticky lg:top-24">
          <p className="eyebrow">Ready to book?</p>
          <h2 className="mt-2 text-2xl">Reserve your salon visit</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Choose a service and continue to appointment times. You can review everything before
            confirming.
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {(salon.staff ?? []).length ? (
              salon.staff!.map((member, i) => (
                <li key={member.name + i}>
                  {member.name}{" "}
                  <span className="text-muted-foreground">� {member.role ?? "Stylist"}</span>
                </li>
              ))
            ) : (
              <li className="text-muted-foreground">Team details coming soon</li>
            )}
          </ul>
          {salon.contact_phone && (
            <p className="mt-5 border-t border-border pt-4 text-sm text-muted-foreground">
              Contact: {salon.contact_phone}
            </p>
          )}
          <Button asChild variant="gold" size="xl" className="mt-6 w-full">
            <Link to="/book/$salonId" params={{ salonId: salon.id }}>
              Book an appointment
            </Link>
          </Button>
        </aside>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 p-3 backdrop-blur lg:hidden">
        <Button asChild variant="gold" size="xl" className="w-full">
          <Link to="/book/$salonId" params={{ salonId: salon.id }}>
            Book an appointment
          </Link>
        </Button>
      </div>
    </div>
  );
}

function Detail() {
  const s = Route.useLoaderData();
  const { salonId } = Route.useParams();
  if (!s) return <LiveSalonDetail salonId={salonId} />;
  return (
    <div className="mx-auto max-w-7xl px-5 py-10 md:px-8">
      <div className="grid gap-3 md:grid-cols-3">
        {s.images.map((src, i) => (
          <img
            key={i}
            src={src}
            alt={`${s.name} gallery ${i + 1} (sample)`}
            className={`w-full rounded-2xl border border-border object-cover ${i === 0 ? "aspect-[4/3] md:col-span-2 md:row-span-2 md:aspect-auto md:h-full" : "aspect-[4/3]"}`}
          />
        ))}
      </div>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <DemoBadge>Sample salon</DemoBadge>
          <h1 className="mt-3 text-5xl">{s.name}</h1>
          <p className="mt-3 text-muted-foreground">{s.blurb}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="size-4" />
              {s.address}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="size-4" />
              {s.hours.label}
            </span>
            <span className="flex items-center gap-1">
              <Star className="size-4 fill-primary text-primary" />
              {s.rating} ({s.reviewCount})
            </span>
          </div>
          <h2 className="mt-10 text-3xl">Service menu</h2>
          <ul className="mt-4 divide-y divide-border">
            {s.services.map((x) => (
              <li key={x.id} className="flex items-center justify-between gap-4 py-4">
                <div>
                  <p className="font-medium">{x.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {x.category} � {x.durationMin} min
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-primary">{formatINR(x.price)}</span>
                  <Button asChild size="sm" variant="line">
                    <Link to="/book/$salonId" params={{ salonId: s.id }} search={{ service: x.id }}>
                      Book
                    </Link>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <h2 className="mt-10 text-3xl">
            Reviews <span className="text-base text-muted-foreground">(sample)</span>
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {s.reviews.map((r) => (
              <div key={r.name} className="surface p-5">
                <p className="text-sm text-primary">{"?".repeat(r.rating)}</p>
                <p className="mt-2">{r.text}</p>
                <p className="mt-3 text-xs text-muted-foreground">
                  {r.name} � {r.date}
                </p>
              </div>
            ))}
          </div>
        </div>
        <aside className="surface h-fit p-6 lg:sticky lg:top-24">
          <p className="eyebrow">Stylists</p>
          <ul className="mt-3 space-y-2 text-sm">
            {s.stylists.map((st) => (
              <li key={st.id}>
                {st.name} <span className="text-muted-foreground">� {st.role}</span>
              </li>
            ))}
          </ul>
          <a
            className="mt-6 inline-flex items-center gap-2 text-sm text-primary underline-offset-4 hover:underline"
            href={salonMapsUrl([s.name, s.address, s.locality, "Hyderabad"])}
            target="_blank"
            rel="noreferrer"
            aria-label={`Get directions to ${s.name}`}
          >
            <MapPin className="size-4" /> Get directions
          </a>
          <Button asChild variant="gold" size="xl" className="mt-6 w-full">
            <Link to="/book/$salonId" params={{ salonId: s.id }} search={{ service: undefined }}>
              Book an appointment
            </Link>
          </Button>
        </aside>
      </div>
    </div>
  );
}

