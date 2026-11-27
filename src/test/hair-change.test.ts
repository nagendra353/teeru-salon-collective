import { describe, it, expect } from "vitest";
import { hairChangeInput } from "@/lib/hair-change";
const img = "data:image/png;base64,iVBORw0KGgo=";
describe("hair change input", () => {
  it("accepts allowed enums", () => expect(hairChangeInput.safeParse({ image: img, target_hairstyle: "bob_cut", hair_color: "auburn" }).success).toBe(true));
  it("rejects unknown hairstyle", () => expect(hairChangeInput.safeParse({ image: img, target_hairstyle: "mullet" }).success).toBe(false));
  it("rejects non-image uploads", () => expect(hairChangeInput.safeParse({ image: "data:text/plain;base64,aGk=" }).success).toBe(false));
  it("rejects photos over 6 MB", () => expect(hairChangeInput.safeParse({ image: "data:image/png;base64," + "A".repeat(8_500_000) }).success).toBe(false));
});
