import type { BookingEvent } from "./booking-status";

export type NotificationChannel = "email" | "sms" | "whatsapp";

export interface NotificationMessage {
  event: BookingEvent;
  bookingId: string;
  recipient: string;
  payload: Record<string, unknown>;
}

export interface NotificationService {
  send(message: NotificationMessage): Promise<void>;
}

export class EmailNotificationService implements NotificationService {
  async send(_message: NotificationMessage): Promise<void> {
    // Email delivery is intentionally deferred; queue integration can be added later.
  }
}
