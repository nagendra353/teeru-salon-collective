import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { FAL_HAIR_ENDPOINT, hairChangeInput } from "./hair-change";

// Best-effort per-visitor limit. Workers are stateless, so this is not durable;
// a database-backed limit needs accounts + storage (Lovable Cloud).
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

export const generateHairPreview = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => hairChangeInput.parse(d))
  .handler(async ({ data }) => {
    const key = process.env["FAL_KEY"];
    if (!key) return { ok: false as const, error: "Hairstyle generation isn't set up yet." };

    const who = getRequestHeader("cf-connecting-ip") ?? getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
    const now = Date.now();
    const recent = (hits.get(who) ?? []).filter((t) => now - t < WINDOW_MS);
    if (recent.length >= MAX_PER_WINDOW) return { ok: false as const, error: "You've reached the preview limit. Try again in an hour." };
    hits.set(who, [...recent, now]);

    const { fal } = await import("@fal-ai/client");
    fal.config({ credentials: key });
    const started = Date.now();
    try {
      const [meta, b64] = data.image.split(",");
      const mime = meta!.slice(5, meta!.indexOf(";"));
      const bytes = Uint8Array.from(atob(b64!), (c) => c.charCodeAt(0));
      const image_url = await fal.storage.upload(new Blob([bytes], { type: mime }));
      const input: Record<string, unknown> = { image_url };
      if (data.target_hairstyle) input["target_hairstyle"] = data.target_hairstyle;
      if (data.hair_color) input["hair_color"] = data.hair_color;
      if (data.aspect_ratio) input["aspect_ratio"] = data.aspect_ratio;
      const result = await fal.subscribe(FAL_HAIR_ENDPOINT, { input: input as never });
      const url = (result.data as { images?: { url: string }[] }).images?.[0]?.url;
      // Minimal usage log: no key, no image data or URLs.
      console.log(JSON.stringify({ evt: "hair_preview", requestId: result.requestId, style: data.target_hairstyle, color: data.hair_color, ms: Date.now() - started, ok: !!url }));
      if (!url) return { ok: false as const, error: "No preview came back. Please try another photo." };
      return { ok: true as const, url, requestId: result.requestId };
    } catch (e) {
      console.error(JSON.stringify({ evt: "hair_preview_error", ms: Date.now() - started, msg: e instanceof Error ? e.message.slice(0, 200) : "unknown" }));
      return { ok: false as const, error: "Preview generation failed. Please try again." };
    }
  });
