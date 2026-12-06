import { describe, expect, it, vi } from "vitest";
import { EmailProviderAdapter, SmsProviderAdapter, WhatsAppProviderAdapter } from "../lib/notification-providers";

const message = { event:"confirmed" as const, bookingId:"b1", recipient:"+919999999999", payload:{notificationOptIn:false, completionCode:"123456"} };

describe("notification provider adapters", () => {
  it("does not send when the user has not opted in", async () => {
    const email = new EmailProviderAdapter();
    await expect(email.send(message)).resolves.toBeUndefined();
  });
  it("keeps paid SMS and WhatsApp adapters disabled", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await new SmsProviderAdapter({SMS_API_KEY:"secret"}).send({...message,payload:{notificationOptIn:true}});
    await new WhatsAppProviderAdapter({WHATSAPP_TOKEN:"secret"}).send({...message,payload:{notificationOptIn:true}});
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
