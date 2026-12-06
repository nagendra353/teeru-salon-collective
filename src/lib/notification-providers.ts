import type { NotificationMessage, NotificationService } from "./notification-service";

export interface NotificationProviderEnv {
  SMS_API_KEY?: string;
  WHATSAPP_TOKEN?: string;
}

const optedIn = (message: NotificationMessage) => message.payload.notificationOptIn === true;

export class EmailProviderAdapter implements NotificationService {
  async send(message: NotificationMessage): Promise<void> {
    if (!optedIn(message)) return;
    // Email delivery remains behind this adapter; connect a provider later without
    // exposing recipient data in logs.
  }
}

export class SmsProviderAdapter implements NotificationService {
  constructor(private readonly env: NotificationProviderEnv) {}
  async send(message: NotificationMessage): Promise<void> {
    if (!optedIn(message) || !this.env.SMS_API_KEY) return;
    // Paid SMS calls intentionally disabled. Never log the key or full phone number.
  }
}

export class WhatsAppProviderAdapter implements NotificationService {
  constructor(private readonly env: NotificationProviderEnv) {}
  async send(message: NotificationMessage): Promise<void> {
    if (!optedIn(message) || !this.env.WHATSAPP_TOKEN) return;
    // Paid WhatsApp calls intentionally disabled. Never log the token or full phone number.
  }
}

export function createNotificationProviders(env: NotificationProviderEnv) {
  return {
    email: new EmailProviderAdapter(),
    sms: new SmsProviderAdapter(env),
    whatsapp: new WhatsAppProviderAdapter(env),
  };
}
