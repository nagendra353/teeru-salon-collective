import { describe, expect, it } from "vitest";
import { assertTransition, canTransition } from "../lib/booking-status";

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
});
