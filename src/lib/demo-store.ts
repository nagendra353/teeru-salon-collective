/** Browser-only demo persistence. Swap for a real backend later. */
export interface DemoBooking {
  ref: string; salonId: string; salonName: string; serviceName: string; price: number;
  stylist: string; date: string; time: string; name: string; phone: string; createdAt: string;
}
export interface PriveMember { name: string; phone: string; points: number; joinedAt: string; redeemed: string[] }

const BK = "teeru.demo.bookings";
const PV = "teeru.demo.prive";

const read = <T,>(k: string, d: T): T => {
  if (typeof window === "undefined") return d;
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; }
};
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };

export const makeRef = () => "TRU-" + Math.random().toString(36).slice(2, 7).toUpperCase();
export const getBookings = () => read<DemoBooking[]>(BK, []);
export const saveBooking = (b: DemoBooking) => write(BK, [b, ...getBookings()]);
export const getMember = () => read<PriveMember | null>(PV, null);
export const saveMember = (m: PriveMember) => write(PV, m);
