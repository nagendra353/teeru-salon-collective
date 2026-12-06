import { describe, expect, it } from "vitest";
import { assertTransition, canTransition } from "@/lib/booking-status";

describe("booking status flow", () => {
  it("allows only the documented transitions", () => {
    expect(canTransition("requested", "confirmed")).toBe(true);
    expect(canTransition("confirmed", "completed")).toBe(true);
    expect(canTransition("requested", "completed")).toBe(false);
    expect(canTransition("completed", "cancelled")).toBe(false);
  });
  it("rejects invalid transitions", () => {
    expect(() => assertTransition("requested", "completed")).toThrow();
    expect(() => assertTransition("declined", "confirmed")).toThrow();
  });
});
