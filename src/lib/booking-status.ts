export type BookingStatus = "requested" | "confirmed" | "declined" | "expired" | "completed" | "cancelled" | "no_show";
export type BookingActorType = "customer" | "owner" | "staff" | "system";
export type BookingEvent = "booking_requested" | "confirmed" | "declined" | "expired" | "reminder" | "cancelled" | "completion_code" | "review_request";

const transitions: Record<BookingStatus, readonly BookingStatus[]> = {
  requested: ["confirmed", "declined", "expired"],
  confirmed: ["completed", "cancelled", "no_show"],
  declined: [], expired: [], completed: [], cancelled: [], no_show: [],
};

export function canTransition(from: BookingStatus, to: BookingStatus): boolean {
  return transitions[from]?.includes(to) ?? false;
}

export function assertTransition(from: BookingStatus, to: BookingStatus): void {
  if (!canTransition(from, to)) throw new Error(`Invalid booking transition: ${from} -> ${to}`);
}

export function notificationEventFor(to: BookingStatus): BookingEvent {
  if (to === "confirmed") return "confirmed";
  if (to === "declined") return "declined";
  if (to === "expired") return "expired";
  if (to === "cancelled") return "cancelled";
  if (to === "completed") return "review_request";
  return "booking_requested";
}
