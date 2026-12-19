import { describe, expect, it } from "vitest";
import { assertTransition, canTransition } from "../lib/booking-status";
import { bookingWriteError } from "../lib/booking-api.server";

describe("booking transitions", () => {
  it("allows the supported customer and staff transitions", () => {
    expect(canTransition("requested", "confirmed")).toBe(true);
    expect(canTransition("confirmed", "completed")).toBe(true);
    expect(canTransition("confirmed", "cancelled")).toBe(true);
  });
  it("rejects invalid transitions", () => {
    expect(canTransition("completed", "confirmed")).toBe(false);
    expect(() => assertTransition("requested", "completed")).toThrow();
    expect(() => assertTransition("declined", "cancelled")).toThrow();
  });
  it("returns safe, actionable booking write errors", () => {
    expect(bookingWriteError(new Error("UNIQUE constraint failed"))).toEqual({ error: "That time slot is already requested. Choose another time.", status: 409 });
    expect(bookingWriteError(new Error("database unavailable"))).toEqual({ error: "We could not create the booking right now. Please try again.", status: 500 });
  });
});
