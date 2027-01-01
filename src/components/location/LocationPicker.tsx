import { Check, LocateFixed, MapPin } from "lucide-react";
import { useState } from "react";
import { clientApiOrigin } from "@/lib/client-api";
import { CITY_OPTIONS } from "@/data/cities";

export type CustomerLocation = {
  lat: number;
  lng: number;
  label: string;
  city: string;
  pincode: string;
};

type Props = { onSaved: (location: CustomerLocation) => void; onSkip: () => void };

async function lookup(url: string): Promise<CustomerLocation> {
  const response = await fetch(
    (url.startsWith("/api") ? clientApiOrigin() : "") + url,
    { credentials: "include", headers: { Accept: "application/json" } },
  );
  if (!response.ok) throw new Error("We could not identify that locality. Try manual entry.");
  const data = await response.json();
  if (data?.location) return data.location as CustomerLocation;
  const item = Array.isArray(data) ? data[0] : data;
  const address = item?.address ?? {};
  const label =
    address.suburb ||
    address.neighbourhood ||
    address.village ||
    address.town ||
    address.city_district ||
    address.city;
  const city = address.city || address.town || address.municipality || address.state_district;
  if (!item || !label || !city)
    throw new Error("We could not identify that locality. Try manual entry.");
  return {
    lat: Number(item.lat),
    lng: Number(item.lon),
    label: String(label),
    city: String(city),
    pincode: String(address.postcode ?? ""),
  };
}

export function LocationPicker({ onSaved, onSkip }: Props) {
  const [label, setLabel] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [resolved, setResolved] = useState<CustomerLocation | null>(null);
  const [manualMode, setManualMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const save = async (location: CustomerLocation, source: "gps" | "manual") => {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(clientApiOrigin() + "/api/teeru/users/me/location", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...location, source }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? "Unable to save location.");
      onSaved(data.location ?? location);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save location.");
    } finally {
      setBusy(false);
    }
  };

  const detect = () => {
    if (!window.isSecureContext && location.hostname !== "localhost")
      return setError("GPS requires HTTPS. Use manual entry instead.");
    if (!navigator.geolocation)
      return setError("Location detection is not supported. Use manual entry instead.");
    setBusy(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        try {
          setResolved(
            await lookup(
              `/api/teeru/geo/reverse?lat=${p.coords.latitude}&lng=${p.coords.longitude}`,
            ),
          );
        } catch {
          // Preserve the GPS coordinates even when reverse geocoding is
          // unavailable. The user can save them or edit the locality manually.
          setResolved({
            lat: p.coords.latitude,
            lng: p.coords.longitude,
            label: "Current location",
            city: "",
            pincode: "",
          });
          setManualMode(true);
          setError("Location detected. Add a locality name if you want a more precise label.");
        } finally {
          setBusy(false);
        }
      },
      (e) => {
        setBusy(false);
        setManualMode(true);
        setError(
          e.code === 1
            ? "Location permission was denied. Enter your locality manually."
            : e.code === 3
              ? "Location detection timed out. Enter your locality manually."
              : "Location is unavailable. Enter it manually.",
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
    );
  };

  const findManual = async () => {
    if (label.trim().length < 2 || city.trim().length < 2)
      return setError("Enter a locality and city.");
    if (pincode && !/^\d{6}$/.test(pincode.trim()))
      return setError("Enter a valid 6-digit pincode.");
    const cityCoordinates: Record<string, [number, number]> = {
      Hyderabad: [17.385, 78.4867],
      Bengaluru: [12.9716, 77.5946],
      Chennai: [13.0827, 80.2707],
      Mumbai: [19.076, 72.8777],
      Delhi: [28.6139, 77.209],
      Pune: [18.5204, 73.8567],
      Visakhapatnam: [17.6868, 83.2185],
      Vijayawada: [16.5062, 80.648],
      Eluru: [16.7107, 81.0952],
    };
    const [lat, lng] = cityCoordinates[city] ?? cityCoordinates.Hyderabad;
    setError("");
    setResolved({ lat, lng, label: label.trim(), city: city.trim(), pincode: pincode.trim() });
  };

  if (resolved)
    return (
      <div className="mt-6 rounded-2xl border border-primary/40 bg-primary/10 p-5">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">Location found</p>
        <p className="mt-2 text-2xl font-medium">{resolved.label}</p>
        <p className="text-muted-foreground">
          {resolved.city}
          {resolved.pincode ? ` � ${resolved.pincode}` : ""}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            disabled={busy}
            onClick={() => save(resolved, manualMode ? "manual" : "gps")}
            className="rounded-full bg-primary px-5 py-3 font-medium text-primary-foreground disabled:opacity-60"
          >
            <Check className="mr-2 inline size-4" />
            {busy ? "Saving..." : "Use this location"}
          </button>
          <button
            disabled={busy}
            onClick={() => setResolved(null)}
            className="rounded-full border border-border px-5 py-3 text-sm"
          >
            Edit
          </button>
        </div>
      </div>
    );
  return (
    <div className="mt-6">
      <button
        disabled={busy}
        onClick={detect}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-medium text-primary-foreground disabled:opacity-60"
      >
        <LocateFixed className="size-4" />
        {busy ? "Finding your locality..." : "Use my current location"}
      </button>
      <button
        type="button"
        onClick={() => setManualMode(true)}
        className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-primary px-5 py-3 text-sm text-primary"
      >
        <MapPin className="size-4" />
        Enter locality manually
      </button>
      {manualMode && (
        <div className="mt-5 grid gap-3">
          <input
            aria-label="Locality"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Locality"
            className="rounded-xl border border-border bg-background px-4 py-3"
          />
          <select
            aria-label="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-xl border border-border bg-background px-4 py-3"
          >
            <option value="">Select city</option>
            {CITY_OPTIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <input
            aria-label="Pincode"
            value={pincode}
            onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="6-digit pincode"
            inputMode="numeric"
            className="rounded-xl border border-border bg-background px-4 py-3"
          />
          <button
            disabled={busy}
            onClick={findManual}
            className="min-h-11 rounded-full border border-primary px-5 py-3 text-sm text-primary"
          >
            {busy ? "Finding..." : "Find this location"}
          </button>
        </div>
      )}
      {error && (
        <p
          className="mt-4 rounded-lg border border-destructive/40 px-4 py-3 text-sm text-destructive"
          role="alert"
        >
          {error}
        </p>
      )}
      <button onClick={onSkip} className="mt-5 w-full text-sm text-muted-foreground underline">
        Skip for now
      </button>
    </div>
  );
}

