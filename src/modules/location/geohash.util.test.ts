import { describe, expect, it } from "vitest";
import { encodeGeohash, haversineKm, neighbors } from "./geohash.util";

describe("location utilities", () => {
  it("encodes the known London coordinate", () => expect(encodeGeohash(51.5074, -0.1278, 6)).toBe("gcpvj0"));
  it("returns the center cell and adjacent cells", () => {
    const cells = neighbors("gcpvj0"); expect(cells).toContain("gcpvj0"); expect(new Set(cells).size).toBeGreaterThanOrEqual(8); expect(cells.length).toBeLessThanOrEqual(9);
  });
  it("calculates a known distance", () => expect(haversineKm({ lat: 0, lng: 0 }, { lat: 0, lng: 1 })).toBeCloseTo(111.195, 2));
});
