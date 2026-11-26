/**
 * TEERU sample content. ALL salons, reviews, stylists and loyalty values below are
 * DEMO data for the prototype — not real businesses or partnerships.
 * Replace with a real inventory source (API / database) later.
 */
import salon1 from "@/assets/salon-1.jpg";
import salon2 from "@/assets/salon-2.jpg";
import salon3 from "@/assets/salon-3.jpg";
import woman from "@/assets/model-woman.jpg";
import man from "@/assets/model-man.jpg";
import kid from "@/assets/model-kid.jpg";

export const images = { salon1, salon2, salon3, woman, man, kid };

export const LOCALITIES = [
  "Gachibowli",
  "Tellapur",
  "Kondapur",
  "Nallagandla",
  "Financial District",
  "Madhapur",
  "Jubilee Hills",
  "Kokapet",
] as const;
export type Locality = (typeof LOCALITIES)[number];

export const CATEGORIES = ["Haircut", "Colour", "Styling", "Spa & Skin", "Beard", "Bridal", "Nails"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Audience = "men" | "women" | "unisex" | "kids";
export const AUDIENCES: { id: Audience; label: string }[] = [
  { id: "men", label: "Men" },
  { id: "women", label: "Women" },
  { id: "unisex", label: "Unisex" },
  { id: "kids", label: "Kids" },
];

export interface Service { id: string; name: string; category: Category; durationMin: number; price: number }
export interface Stylist { id: string; name: string; role: string }
export interface Review { name: string; rating: number; text: string; date: string }
export interface Salon {
  id: string;
  name: string;
  locality: Locality;
  address: string;
  audiences: Audience[];
  rating: number;
  reviewCount: number;
  hours: { open: string; close: string; label: string };
  tags: string[];
  images: string[];
  blurb: string;
  services: Service[];
  stylists: Stylist[];
  reviews: Review[];
}

const svc = (id: string, name: string, category: Category, durationMin: number, price: number): Service => ({ id, name, category, durationMin, price });

export const SALONS: Salon[] = [
  {
    id: "maison-noir-gachibowli",
    name: "Maison Noir",
    locality: "Gachibowli",
    address: "Sample address · Road No. 2, Gachibowli",
    audiences: ["women", "unisex"],
    rating: 4.9, reviewCount: 412,
    hours: { open: "10:00", close: "21:00", label: "10 AM – 9 PM" },
    tags: ["Colour studio", "Balayage", "Premium"],
    images: [salon1, salon3, woman],
    blurb: "A low-lit atelier for considered colour and precision cutting.",
    services: [
      svc("mn1", "Signature haircut & blow-dry", "Haircut", 60, 1800),
      svc("mn2", "Balayage", "Colour", 180, 7500),
      svc("mn3", "Root touch-up", "Colour", 75, 2600),
      svc("mn4", "Keratin smoothing", "Styling", 150, 6500),
      svc("mn5", "Hydra facial", "Spa & Skin", 60, 3200),
    ],
    stylists: [
      { id: "s1", name: "Aanya R.", role: "Colour director" },
      { id: "s2", name: "Kabir M.", role: "Senior stylist" },
    ],
    reviews: [
      { name: "Priya S.", rating: 5, text: "Best balayage I've had in the city. Calm, unhurried space.", date: "Oct 2026" },
      { name: "Meera K.", rating: 5, text: "Aanya understood exactly the tone I wanted.", date: "Sep 2026" },
    ],
  },
  {
    id: "the-gentry-kondapur",
    name: "The Gentry Barber Co.",
    locality: "Kondapur",
    address: "Sample address · Botanical Garden Rd, Kondapur",
    audiences: ["men", "kids"],
    rating: 4.8, reviewCount: 638,
    hours: { open: "09:00", close: "22:00", label: "9 AM – 10 PM" },
    tags: ["Fades", "Hot towel shave", "Walk-ins"],
    images: [man, salon3, salon1],
    blurb: "Classic barbering with a modern edge — fades, tapers and hot towel rituals.",
    services: [
      svc("tg1", "Skin fade", "Haircut", 45, 650),
      svc("tg2", "Textured crop", "Haircut", 45, 600),
      svc("tg3", "Beard sculpt & hot towel", "Beard", 30, 450),
      svc("tg4", "Kids' cut (under 12)", "Haircut", 30, 400),
      svc("tg5", "Grey blending", "Colour", 40, 900),
    ],
    stylists: [
      { id: "s1", name: "Imran A.", role: "Master barber" },
      { id: "s2", name: "Rohit V.", role: "Barber" },
      { id: "s3", name: "Sameer J.", role: "Barber" },
    ],
    reviews: [
      { name: "Arjun P.", rating: 5, text: "Sharpest fade around. Booked my next one before I left.", date: "Nov 2026" },
      { name: "Vikram T.", rating: 4, text: "Great for my son too — patient and quick.", date: "Oct 2026" },
    ],
  },
  {
    id: "ivory-atelier-tellapur",
    name: "Ivory Atelier",
    locality: "Tellapur",
    address: "Sample address · Tellapur Main Rd",
    audiences: ["women", "unisex", "kids"],
    rating: 4.7, reviewCount: 221,
    hours: { open: "10:00", close: "20:00", label: "10 AM – 8 PM" },
    tags: ["Family friendly", "Bridal", "Nails"],
    images: [salon2, woman, kid],
    blurb: "A light-filled family studio with gentle kids' cuts and bridal artistry.",
    services: [
      svc("ia1", "Layered cut", "Haircut", 60, 1400),
      svc("ia2", "Kids' gentle cut", "Haircut", 30, 450),
      svc("ia3", "Bridal hair & makeup trial", "Bridal", 120, 6000),
      svc("ia4", "Gel manicure", "Nails", 45, 1100),
      svc("ia5", "Blow-dry & waves", "Styling", 45, 950),
    ],
    stylists: [
      { id: "s1", name: "Divya N.", role: "Bridal artist" },
      { id: "s2", name: "Sana F.", role: "Stylist" },
    ],
    reviews: [
      { name: "Lakshmi R.", rating: 5, text: "My daughter actually enjoyed her haircut. A first!", date: "Nov 2026" },
      { name: "Ritu G.", rating: 4, text: "Lovely bridal trial, very organised.", date: "Aug 2026" },
    ],
  },
  {
    id: "copper-and-comb-nallagandla",
    name: "Copper & Comb",
    locality: "Nallagandla",
    address: "Sample address · Nallagandla Rd",
    audiences: ["unisex"],
    rating: 4.6, reviewCount: 189,
    hours: { open: "09:30", close: "21:00", label: "9:30 AM – 9 PM" },
    tags: ["Value", "Unisex", "Quick slots"],
    images: [salon3, salon2, man],
    blurb: "Neighbourhood unisex salon — honest prices, quick turnarounds.",
    services: [
      svc("cc1", "Men's haircut", "Haircut", 30, 350),
      svc("cc2", "Women's trim", "Haircut", 40, 550),
      svc("cc3", "Global colour", "Colour", 120, 3200),
      svc("cc4", "Head massage", "Spa & Skin", 30, 500),
      svc("cc5", "Beard trim", "Beard", 20, 200),
    ],
    stylists: [
      { id: "s1", name: "Naveen K.", role: "Stylist" },
      { id: "s2", name: "Pooja L.", role: "Stylist" },
    ],
    reviews: [
      { name: "Kiran B.", rating: 5, text: "Reliable and always on time.", date: "Oct 2026" },
      { name: "Anjali D.", rating: 4, text: "Good colour for the price.", date: "Sep 2026" },
    ],
  },
  {
    id: "lumiere-financial-district",
    name: "Lumière Studio",
    locality: "Financial District",
    address: "Sample address · Nanakramguda, Financial District",
    audiences: ["women", "men", "unisex"],
    rating: 4.8, reviewCount: 354,
    hours: { open: "08:00", close: "21:00", label: "8 AM – 9 PM" },
    tags: ["Express lunch slots", "Skin", "Premium"],
    images: [salon2, salon1, woman],
    blurb: "Polished express grooming built around the workday.",
    services: [
      svc("lu1", "Express cut (30 min)", "Haircut", 30, 900),
      svc("lu2", "Signature styling", "Styling", 45, 1500),
      svc("lu3", "Glow facial", "Spa & Skin", 50, 2800),
      svc("lu4", "Highlights", "Colour", 150, 5500),
      svc("lu5", "Classic manicure", "Nails", 40, 800),
    ],
    stylists: [
      { id: "s1", name: "Tara S.", role: "Creative lead" },
      { id: "s2", name: "Aditya R.", role: "Stylist" },
    ],
    reviews: [
      { name: "Neha V.", rating: 5, text: "In and out in my lunch break, looking great.", date: "Nov 2026" },
      { name: "Rahul S.", rating: 5, text: "Clean, quiet, punctual.", date: "Oct 2026" },
    ],
  },
  {
    id: "studio-kesh-madhapur",
    name: "Studio Kesh",
    locality: "Madhapur",
    address: "Sample address · Ayyappa Society, Madhapur",
    audiences: ["men", "women", "unisex"],
    rating: 4.5, reviewCount: 502,
    hours: { open: "10:00", close: "22:00", label: "10 AM – 10 PM" },
    tags: ["Trendy cuts", "Curly hair", "Late hours"],
    images: [salon1, man, salon3],
    blurb: "Trend-led cuts and curl specialists open late in the heart of Madhapur.",
    services: [
      svc("sk1", "Curly cut", "Haircut", 60, 1300),
      svc("sk2", "Pompadour styling", "Styling", 40, 700),
      svc("sk3", "Fashion colour", "Colour", 150, 4800),
      svc("sk4", "Beard design", "Beard", 30, 400),
    ],
    stylists: [
      { id: "s1", name: "Zoya H.", role: "Curl specialist" },
      { id: "s2", name: "Manish P.", role: "Stylist" },
    ],
    reviews: [
      { name: "Farah A.", rating: 5, text: "Finally someone who knows curls.", date: "Nov 2026" },
      { name: "Siddharth N.", rating: 4, text: "Busy but worth it.", date: "Sep 2026" },
    ],
  },
  {
    id: "little-locks-kokapet",
    name: "Little Locks & Co.",
    locality: "Kokapet",
    address: "Sample address · Kokapet",
    audiences: ["kids", "unisex"],
    rating: 4.7, reviewCount: 143,
    hours: { open: "10:00", close: "19:00", label: "10 AM – 7 PM" },
    tags: ["Kids specialists", "First haircut", "Play corner"],
    images: [kid, salon2, salon3],
    blurb: "Patient, playful kids' haircuts with a quiet corner for parents too.",
    services: [
      svc("ll1", "First haircut ritual", "Haircut", 30, 500),
      svc("ll2", "Kids' cut", "Haircut", 30, 400),
      svc("ll3", "Parent trim", "Haircut", 30, 450),
      svc("ll4", "Kids' braids & styling", "Styling", 30, 350),
    ],
    stylists: [{ id: "s1", name: "Asha M.", role: "Kids' stylist" }],
    reviews: [
      { name: "Sunita P.", rating: 5, text: "Made my toddler's first haircut so easy.", date: "Oct 2026" },
    ],
  },
  {
    id: "aurum-jubilee-hills",
    name: "Aurum Salon & Spa",
    locality: "Jubilee Hills",
    address: "Sample address · Road No. 36, Jubilee Hills",
    audiences: ["women", "men", "unisex"],
    rating: 4.9, reviewCount: 290,
    hours: { open: "10:00", close: "21:00", label: "10 AM – 9 PM" },
    tags: ["Luxury", "Spa", "Bridal"],
    images: [salon1, woman, salon2],
    blurb: "Full-service luxury salon and spa with private bridal suites.",
    services: [
      svc("au1", "Luxury cut & finish", "Haircut", 75, 2500),
      svc("au2", "Bridal package trial", "Bridal", 150, 9000),
      svc("au3", "Signature spa ritual", "Spa & Skin", 90, 4500),
      svc("au4", "Gentleman's grooming", "Beard", 45, 1200),
    ],
    stylists: [
      { id: "s1", name: "Ishita K.", role: "Artistic director" },
      { id: "s2", name: "Dev A.", role: "Senior stylist" },
    ],
    reviews: [
      { name: "Kavya M.", rating: 5, text: "Pure indulgence, impeccable service.", date: "Nov 2026" },
    ],
  },
];

export const startingPrice = (s: Salon) => Math.min(...s.services.map((x) => x.price));
export const getSalon = (id: string) => SALONS.find((s) => s.id === id);
export const formatINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Deterministic demo availability: some slots are "taken" based on date + stylist. */
export function slotsFor(salon: Salon, dateISO: string, stylistId: string | null): { time: string; available: boolean }[] {
  const [oh = 10] = salon.hours.open.split(":").map(Number);
  const [ch = 20] = salon.hours.close.split(":").map(Number);
  const seed = [...(dateISO + (stylistId ?? "any") + salon.id)].reduce((a, c) => a + c.charCodeAt(0), 0);
  const out: { time: string; available: boolean }[] = [];
  for (let h = oh; h < ch; h++) {
    for (const m of [0, 30]) {
      const i = out.length;
      const t = `${String(h).padStart(2, "0")}:${m === 0 ? "00" : "30"}`;
      out.push({ time: t, available: (seed + i * 7) % 5 !== 0 });
    }
  }
  return out;
}

export type StyleGroup = "men" | "women" | "kids";
export interface Hairstyle { id: string; name: string; note: string; hue: number }
export const HAIRSTYLES: Record<StyleGroup, Hairstyle[]> = {
  men: [
    { id: "fade", name: "Skin fade", note: "Clean taper, short sides", hue: 30 },
    { id: "crop", name: "Textured crop", note: "Choppy fringe, low maintenance", hue: 40 },
    { id: "pompadour", name: "Pompadour", note: "Volume swept up and back", hue: 20 },
    { id: "buzz", name: "Buzz cut", note: "Even, ultra-short all over", hue: 50 },
    { id: "quiff", name: "Side-part quiff", note: "Polished office classic", hue: 35 },
  ],
  women: [
    { id: "layers", name: "Soft layers", note: "Movement through the lengths", hue: 25 },
    { id: "bob", name: "Blunt bob", note: "Chin-length, sharp line", hue: 15 },
    { id: "bangs", name: "Curtain bangs", note: "Face-framing, parted centre", hue: 35 },
    { id: "lob", name: "Textured lob", note: "Shoulder-grazing waves", hue: 45 },
    { id: "pixie", name: "Pixie", note: "Short, cropped, confident", hue: 10 },
  ],
  kids: [
    { id: "kclassic", name: "Classic short", note: "Neat and easy to manage", hue: 40 },
    { id: "kbowl", name: "Rounded bob", note: "Soft rounded shape", hue: 30 },
    { id: "kcrew", name: "Crew cut", note: "Cool for warm weather", hue: 50 },
    { id: "kbraid", name: "Simple braids", note: "Tidy for school days", hue: 20 },
  ],
};

export const TIERS = [
  { name: "Silver", min: 0, perks: ["1 point per ₹10", "Birthday treat"] },
  { name: "Gold", min: 1500, perks: ["1.25× points", "Priority slots", "Free add-on monthly"] },
  { name: "Black", min: 4000, perks: ["1.5× points", "Concierge booking", "Exclusive events"] },
] as const;

export const REWARDS = [
  { id: "r1", name: "Complimentary head massage", cost: 300 },
  { id: "r2", name: "₹250 off any service", cost: 500 },
  { id: "r3", name: "Free beard or fringe trim", cost: 400 },
  { id: "r4", name: "Hydra facial upgrade", cost: 1200 },
];

export const DEMO_VISITS = [
  { date: "12 Nov 2026", salon: "The Gentry Barber Co.", service: "Skin fade", points: 65 },
  { date: "28 Oct 2026", salon: "Lumière Studio", service: "Glow facial", points: 280 },
  { date: "03 Oct 2026", salon: "Maison Noir", service: "Root touch-up", points: 260 },
  { date: "14 Sep 2026", salon: "Copper & Comb", service: "Head massage", points: 50 },
];

export const TESTIMONIALS = [
  { name: "Sneha, Gachibowli", text: "I compared three salons in a minute and booked a Sunday slot without a single phone call." },
  { name: "Rohan, Kondapur", text: "Tried the hairstyle preview before going for a fade. Walked in knowing exactly what to ask for." },
  { name: "Anitha, Tellapur", text: "Finding a patient kids' stylist near home was the win for our family." },
];
