import { describe, expect, it } from "vitest";
import { customerSchema, pointsFor } from "@/lib/booking-schema";

describe("booking rules", () => {
  it("accepts a valid Indian mobile number", () => {
    expect(customerSchema.safeParse({ name: "Asha", phone: "9876543210" }).success).toBe(true);
  });
  it("rejects a short phone number", () => {
    expect(customerSchema.safeParse({ name: "Asha", phone: "12345" }).success).toBe(false);
  });
  it("earns 1 point per ₹10", () => {
    expect(pointsFor(650)).toBe(65);
  });
});
