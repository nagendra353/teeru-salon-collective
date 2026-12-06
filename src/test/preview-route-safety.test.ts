import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

describe("preview route safety", () => {
  it("keeps the real preview implementation", () => {
    const source = readFileSync("src/lib/teeru-api.server.ts", "utf8");
    expect(source).not.toContain("truncated during restore");
    expect(source).not.toContain("status: 501");
    expect(source).toContain("FAL_HAIR_ENDPOINT");
  });
});
