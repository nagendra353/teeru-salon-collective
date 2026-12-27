import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { clientApiOrigin } from "../../lib/client-api";

type Day = { day: string; open: boolean; from: string; to: string };
type Employee = {
  id: string;
  name: string;
  role: string;
  phone: string;
  availability: string;
  profileConsent: boolean;
  photoConsent: boolean;
};
type Service = { id: string; name: string; price: string; duration: string };
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const uid = () => crypto.randomUUID();
const hoursDefault = days.map((day) => ({
  day,
  open: day !== "Sunday",
  from: "09:00",
  to: "19:00",
}));
const emp = (): Employee => ({
  id: uid(),
  name: "",
  role: "Stylist",
  phone: "",
  availability: "Mon-Sat � 09:00-19:00",
  profileConsent: false,
  photoConsent: false,
});
const svc = (): Service => ({ id: uid(), name: "", price: "", duration: "30" });
const phone = (v: unknown) =>
  String(v ?? "")
    .replace(/\D/g, "")
    .slice(-10);
const dateOk = (v: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v + "T00:00:00Z"));
const gstOk = (v: string) =>
  !v || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(v);
export const Route = createFileRoute("/owner/onboarding")({ component: OwnerOnboarding });
function OwnerOnboarding() {
  const api = clientApiOrigin(),
    navigate = useNavigate(),
    [loading, setLoading] = useState(true),
    [saving, setSaving] = useState(false),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(false),
    [dirty, setDirty] = useState(false),
    [step, setStep] = useState(1);
  const [name, setName] = useState(""),
    [coverImageUrl, setCover] = useState(""),
    [imagePreview, setPreview] = useState(""),
    [tradeLicence, setLicence] = useState(""),
    [phoneNo, setPhone] = useState(""),
    [address, setAddress] = useState(""),
    [city, setCity] = useState("Hyderabad"),
    [locality, setLocality] = useState(""),
    [pinCode, setPin] = useState(""),
    [type, setType] = useState("Unisex"),
    [gstin, setGstin] = useState(""),
    [holidays, setHolidays] = useState<string[]>([]),
    [holiday, setHoliday] = useState(""),
    [hours, setHours] = useState<Day[]>(hoursDefault),
    [employees, setEmployees] = useState<Employee[]>([emp()]),
    [services, setServices] = useState<Service[]>([svc()]),
    [locationUrl, setLocationUrl] = useState(""),
    [isLive, setIsLive] = useState(true);
  const draft = "teeru-owner-onboarding-draft",
    change = (fn: () => void) => {
      fn();
      setDirty(true);
      setSaved(false);
    };
  const input =
    "w-full rounded-xl border border-border bg-background px-4 py-3 disabled:opacity-50";
  useEffect(() => {
    fetch(api + "/api/teeru/owner/salon", { credentials: "include" })
      .then(async (r) => {
        const p = await r.json();
        if (r.status === 401 || r.status === 403) {
          navigate({ to: "/owner/login" });
          return;
        }
        if (!r.ok) throw Error(p.error);
        const s = p.salon;
        if (!s) return;
        setName(s.name ?? "");
        setCover(s.image_url ?? "");
        if (/^data:image|^https?:/.test(s.image_url ?? "")) setPreview(s.image_url);
        setPhone(phone(s.contact_phone));
        setAddress(s.address ?? "");
        setCity(s.city ?? "Hyderabad");
        setLocality(s.locality ?? "");
        setPin(s.pin_code ?? "");
        setLicence(s.trade_licence ?? "");
        setGstin(s.gstin ?? "");
        setLocationUrl(s.location_url ?? "");
        setIsLive(s.is_live === undefined ? true : Boolean(s.is_live));
        setHolidays(s.holidays ?? []);
        if (s.hours?.length)
          setHours(
            days.map((day) => {
              const h = s.hours.find((x: any) => x.day === day);
              return {
                day,
                open: Boolean(h?.is_open),
                from: h?.opens_at ?? "09:00",
                to: h?.closes_at ?? "19:00",
              };
            }),
          );
        if (s.employees?.length)
          setEmployees(
            s.employees.map((x: any) => ({
              ...emp(),
              ...x,
              id: x.id ?? uid(),
              phone: phone(x.phone),
            })),
          );
        if (s.services?.length) setServices(s.services.map((x: any) => ({ ...x, id: uid() })));
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    const f = (e: BeforeUnloadEvent) => {
      if (dirty && !saved) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    addEventListener("beforeunload", f);
    return () => removeEventListener("beforeunload", f);
  }, [dirty, saved]);
  useEffect(() => {
    if (dirty && !loading)
      localStorage.setItem(
        draft,
        JSON.stringify({
          name,
          coverImageUrl,
          tradeLicence,
          phoneNo,
          address,
          city,
          locality,
          pinCode,
          type,
          gstin,
          locationUrl,
          isLive,
          holidays,
          hours,
          employees,
          services,
        }),
      );
  }, [
    dirty,
    loading,
    name,
    coverImageUrl,
    tradeLicence,
    phoneNo,
    address,
    city,
    locality,
    pinCode,
    type,
    gstin,
    holidays,
    hours,
    employees,
    services,
  ]);
  const file = (f?: File) => {
    if (!f) return;
    if (
      !["image/jpeg", "image/png", "application/pdf"].includes(f.type) ||
      f.size > 6 * 1024 * 1024
    ) {
      setError("Upload JPG, PNG or PDF up to 6 MB.");
      return;
    }
    const r = new FileReader();
    r.onload = () => {
      const v = String(r.result ?? "");
      if (f.type === "application/pdf") change(() => setLicence(v));
      else {
        const im = new Image();
        im.onload = () => {
          const c = document.createElement("canvas"),
            scale = Math.min(1, 900 / im.width);
          c.width = im.width * scale;
          c.height = im.height * scale;
          c.getContext("2d")?.drawImage(im, 0, 0, c.width, c.height);
          const out = c.toDataURL("image/jpeg", 0.72);
          change(() => {
            setCover(out);
            setPreview(out);
          });
        };
        im.src = v;
      }
    };
    r.readAsDataURL(f);
  };
  const valid = () => {
    if (name.trim().length < 2) return "Shop name must contain at least 2 characters.";
    if (address.trim().length < 5) return "Address must contain at least 5 characters.";
    if (city.trim().length < 2) return "City must contain at least 2 characters.";
    if (locality.trim().length < 2) return "Locality must contain at least 2 characters.";
    if (!/^\d{6}$/.test(pinCode)) return "Enter a valid 6-digit PIN.";
    if (!/^\d{10}$/.test(phone(phoneNo))) return "Enter a valid 10-digit contact number.";
    if (!tradeLicence) return "Trade licence is required.";
    if (!gstOk(gstin)) return "Enter a valid GSTIN.";
    if (holidays.some((x) => !dateOk(x))) return "Remove invalid holiday dates.";
    if (hours.some((x) => x.open && x.from >= x.to))
      return "Closing time must be later than opening time.";
    if (services.some((x) => !x.name.trim() || Number(x.price) < 0 || Number(x.duration) < 5))
      return "Complete every service.";
    if (employees.some((x) => x.phone && !/^\d{10}$/.test(phone(x.phone))))
      return "Employee phones must contain 10 digits.";
    return "";
  };
  async function logout() {
    await fetch(api + "/api/teeru/auth/logout", { method: "POST", credentials: "include" });
    navigate({ to: "/owner/login" });
  }
  async function saveVisibility(next: boolean) {
    setSaving(true); setError("");
    try {
      const r = await fetch(api + "/api/teeru/owner/salon", { method: "PATCH", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ locationUrl, isLive: next }) });
      const p = await r.json(); if (!r.ok) throw Error(p.error); setIsLive(Boolean(p.isLive));
    } catch (e) { setError(e instanceof Error ? e.message : "Could not update visibility."); } finally { setSaving(false); }
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const err = valid();
    setError(err);
    if (err) return;
    setSaving(true);
    try {
      const r = await fetch(api + "/api/teeru/owner/salon", {
        method: "PUT",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          coverImageUrl,
          phone: phone(phoneNo),
          address,
          city,
          type,
          locality,
          pinCode,
          tradeLicence,
          gstin,
          holidays,
          hours,
          employees: employees.filter((x) => x.name.trim()),
          services: services.filter((x) => x.name.trim()),
        }),
      });
      const p = await r.json();
      if (!r.ok) throw Error(p.error);
      localStorage.removeItem(draft);
      setDirty(false);
      setSaved(true);
      setTimeout(() => navigate({ to: "/owner/pending" }), 500);
    } catch (x) {
      setError(x instanceof Error ? x.message : "Could not save salon details.");
    } finally {
      setSaving(false);
    }
  }
  const disabled = loading || saving;
  return (
    <main className="mx-auto max-w-5xl px-5 py-16">
      <div className="flex flex-wrap items-center gap-3"><h1 className="mr-auto text-4xl">Tell customers about your salon</h1><button type="button" onClick={() => void saveVisibility(!isLive)} disabled={disabled} className="rounded-full border px-4 py-2">Store visible: {isLive ? "ON" : "OFF"}</button><button type="button" onClick={() => void logout()} disabled={disabled} className="rounded-full border px-4 py-2">Log out</button></div>
      <p className="mt-3 text-muted-foreground">
        Complete these four sections, then submit for approval.
      </p>
      <ol className="mt-6 grid gap-2 sm:grid-cols-4">
        {["Salon details", "Hours and holidays", "Services and team", "Submit for review"].map(
          (x, i) => (
            <li
              key={x}
              className={`rounded-lg border p-3 text-sm ${step === i + 1 ? "border-primary text-primary" : "border-border"}`}
            >
              <b>{i + 1}.</b> {x}
            </li>
          ),
        )}
      </ol>
      {loading && <p className="my-5 rounded-xl border p-4">Loading saved details.</p>}
      {error && (
        <p role="alert" className="my-5 rounded-xl border border-destructive p-4 text-destructive">
          {error}
        </p>
      )}
      <form onSubmit={submit} noValidate className="space-y-6 mt-6">
        <section className="rounded-2xl border bg-card p-6">
          <h2 className="text-xl">Salon details</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {[
              ["Shop name", name, setName],
              ["Contact number", phoneNo, setPhone],
              ["Address", address, setAddress],
              ["City", city, setCity],
              ["Locality", locality, setLocality],
              ["PIN code", pinCode, setPin],
              ["Trade licence number", tradeLicence, setLicence],
              ["GSTIN", gstin, setGstin],
            ].map(([label, value, setter]: any) => (
              <label key={label}>
                {label}
                <input
                  disabled={disabled}
                  value={value}
                  onChange={(e) =>
                    change(() =>
                      setter(label === "Contact number" ? phone(e.target.value) : e.target.value),
                    )
                  }
                  className={input}
                />
              </label>
            ))}
            <label>Google Maps URL<input aria-label="Google Maps URL" disabled={disabled} value={locationUrl} onChange={e => change(() => setLocationUrl(e.target.value))} className={input} placeholder="https://www.google.com/maps/..." />{locationUrl && <a className="mt-2 inline-block underline" href={locationUrl} target="_blank" rel="noreferrer">Open in Maps</a>}</label>
            <label>
              Salon type
              <select
                disabled={disabled}
                value={type}
                onChange={(e) => change(() => setType(e.target.value))}
                className={input}
              >
                <option>Unisex</option>
                <option>Men</option>
                <option>Women</option>
                <option>Kids</option>
              </select>
            </label>
            <label>
              Cover photo
              <input
                disabled={disabled}
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={(e) => file(e.target.files?.[0])}
                className={input}
              />
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Salon cover preview"
                  className="mt-3 max-h-32 rounded-lg"
                />
              )}
            </label>
            <label>
              Trade licence document
              <input
                disabled={disabled}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                onChange={(e) => file(e.target.files?.[0])}
                className={input}
              />
            </label>
            <div>
              <span>Holiday dates</span>
              <div className="flex gap-2">
                <input
                  disabled={disabled}
                  type="date"
                  value={holiday}
                  onChange={(e) => setHoliday(e.target.value)}
                  className={input}
                />
                <button
                  type="button"
                  disabled={disabled || !dateOk(holiday)}
                  onClick={() =>
                    change(() => {
                      setHolidays([...holidays, holiday]);
                      setHoliday("");
                    })
                  }
                  className="rounded-full border px-4"
                >
                  Add
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {holidays.map((h, i) => (
                  <button
                    type="button"
                    key={h + i}
                    onClick={() => change(() => setHolidays(holidays.filter((_, x) => x !== i)))}
                    className="chip"
                  >
                    {h} x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section className="rounded-2xl border bg-card p-6">
          <div className="flex items-center justify-between"><h2 className="text-xl">Opening hours</h2><button type="button" disabled={disabled} className="rounded-full border px-4 py-2" onClick={() => change(() => { const mon = hours.find(h => h.day === "Monday"); if (!mon) return; setHours(hours.map(h => h.day === "Sunday" ? h : { ...h, open: true, from: mon.from, to: mon.to })); })}>Copy Monday to all open days</button></div>
          {hours.map((h, i) => (
            <div key={h.day} className="grid gap-3 py-2 sm:grid-cols-[1fr_auto_130px_130px]">
              <span>{h.day}</span>
              <label>
                <input
                  disabled={disabled}
                  type="checkbox"
                  checked={h.open}
                  onChange={(e) =>
                    change(() =>
                      setHours(
                        hours.map((x, j) => (j === i ? { ...x, open: e.target.checked } : x)),
                      ),
                    )
                  }
                />{" "}
                Open
              </label>
              <input
                disabled={disabled || !h.open}
                type="time"
                value={h.from}
                onChange={(e) =>
                  change(() =>
                    setHours(hours.map((x, j) => (j === i ? { ...x, from: e.target.value } : x))),
                  )
                }
                className="rounded-lg border bg-background px-2"
              />
              <input
                disabled={disabled || !h.open}
                type="time"
                value={h.to}
                onChange={(e) =>
                  change(() =>
                    setHours(hours.map((x, j) => (j === i ? { ...x, to: e.target.value } : x))),
                  )
                }
                className="rounded-lg border bg-background px-2"
              />
            </div>
          ))}
        </section>
        <section className="rounded-2xl border bg-card p-6">
          <div className="flex justify-between">
            <h2 className="text-xl">Services and prices</h2>
            <button
              type="button"
              disabled={disabled}
              onClick={() => change(() => setServices([...services, svc()]))}
              className="rounded-full border px-4 py-2"
            >
              Add service
            </button>
          </div>
          {services.map((s) => (
            <div key={s.id} className="mt-3 grid gap-3 md:grid-cols-4">
              <input
                disabled={disabled}
                value={s.name}
                placeholder="Service"
                onChange={(e) =>
                  change(() =>
                    setServices(
                      services.map((x) => (x.id === s.id ? { ...x, name: e.target.value } : x)),
                    ),
                  )
                }
                className={input}
              />
              <input
                disabled={disabled}
                type="number"
                value={s.price}
                placeholder="Price"
                onChange={(e) =>
                  change(() =>
                    setServices(
                      services.map((x) => (x.id === s.id ? { ...x, price: e.target.value } : x)),
                    ),
                  )
                }
                className={input}
              />
              <input
                disabled={disabled}
                type="number"
                min="5"
                value={s.duration}
                placeholder="Minutes"
                onChange={(e) =>
                  change(() =>
                    setServices(
                      services.map((x) => (x.id === s.id ? { ...x, duration: e.target.value } : x)),
                    ),
                  )
                }
                className={input}
              />
              <button
                type="button"
                disabled={disabled || services.length === 1}
                onClick={() => change(() => setServices(services.filter((x) => x.id !== s.id)))}
                className="text-destructive"
              >
                Remove
              </button>
            </div>
          ))}
        </section>
        <section className="rounded-2xl border bg-card p-6">
          <div className="flex justify-between">
            <h2 className="text-xl">Employee profiles</h2>
            <button
              type="button"
              disabled={disabled}
              onClick={() => change(() => setEmployees([...employees, emp()]))}
              className="rounded-full border px-4 py-2"
            >
              Add employee
            </button>
          </div>
          {employees.map((x) => (
            <div key={x.id} className="mt-3 grid gap-3 md:grid-cols-4">
              <input
                disabled={disabled}
                value={x.name}
                placeholder="Name"
                onChange={(e) =>
                  change(() =>
                    setEmployees(
                      employees.map((y) => (y.id === x.id ? { ...y, name: e.target.value } : y)),
                    ),
                  )
                }
                className={input}
              />
              <input
                disabled={disabled}
                value={x.role}
                placeholder="Role"
                onChange={(e) =>
                  change(() =>
                    setEmployees(
                      employees.map((y) => (y.id === x.id ? { ...y, role: e.target.value } : y)),
                    ),
                  )
                }
                className={input}
              />
              <input
                disabled={disabled}
                maxLength={10}
                value={x.phone}
                placeholder="10-digit phone"
                onChange={(e) =>
                  change(() =>
                    setEmployees(
                      employees.map((y) =>
                        y.id === x.id ? { ...y, phone: phone(e.target.value) } : y,
                      ),
                    ),
                  )
                }
                className={input}
              />
              <input
                disabled={disabled}
                value={x.availability}
                placeholder="Availability"
                onChange={(e) =>
                  change(() =>
                    setEmployees(
                      employees.map((y) =>
                        y.id === x.id ? { ...y, availability: e.target.value } : y,
                      ),
                    ),
                  )
                }
                className={input}
              />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" aria-label="Employee profile consent" disabled={disabled} checked={x.profileConsent} onChange={e => change(() => setEmployees(employees.map(y => y.id === x.id ? { ...y, profileConsent: e.target.checked } : y)))} /> Profile consent</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" aria-label="Employee photo consent" disabled={disabled} checked={x.photoConsent} onChange={e => change(() => setEmployees(employees.map(y => y.id === x.id ? { ...y, photoConsent: e.target.checked } : y)))} /> Photo consent</label>
              <button
                type="button"
                disabled={disabled || employees.length === 1}
                onClick={() => change(() => setEmployees(employees.filter((y) => y.id !== x.id)))}
                className="text-left text-destructive"
              >
                Remove employee
              </button>
            </div>
          ))}
        </section>
        <div className="flex gap-4">
          <button disabled={disabled} type="submit" className="rounded-full bg-primary px-6 py-3">
            {saving ? "Saving." : "Submit for approval"}
          </button>
          <Link to="/owner/pending" className="underline">
            View status
          </Link>
          {saved && <span className="text-primary">Saved.</span>}
        </div>
      </form>
    </main>
  );
}
