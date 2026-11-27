import { z } from "zod";

/** Shared (client-safe) contract for fal-ai/image-apps-v2/hair-change. */
export const FAL_HAIR_ENDPOINT = "fal-ai/image-apps-v2/hair-change";

export const TARGET_HAIRSTYLES = ["short_hair", "medium_long_hair", "long_hair", "curly_hair", "wavy_hair", "high_ponytail", "bun", "bob_cut", "pixie_cut", "braids", "straight_hair", "afro", "dreadlocks", "buzz_cut", "mohawk", "bangs", "side_part", "middle_part"] as const;
export const HAIR_COLORS = ["black", "dark_brown", "light_brown", "blonde", "platinum_blonde", "red", "auburn", "gray", "silver", "blue", "green", "purple", "pink", "rainbow", "natural", "highlights", "ombre", "balayage"] as const;
export const ASPECT_RATIOS = ["1:1", "16:9", "9:16", "4:3", "3:4"] as const;
export const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_IMAGE_BYTES = 6 * 1024 * 1024;

/** Maps TEERU curated styles to the model's hairstyle enum. */
export const STYLE_TO_TARGET: Record<string, (typeof TARGET_HAIRSTYLES)[number]> = {
  fade: "buzz_cut", crop: "short_hair", pompadour: "short_hair", buzz: "buzz_cut", quiff: "side_part",
  layers: "medium_long_hair", bob: "bob_cut", bangs: "bangs", lob: "wavy_hair", pixie: "pixie_cut",
  kclassic: "short_hair", kbowl: "bob_cut", kcrew: "buzz_cut", kbraid: "braids",
};

export const label = (v: string) => v.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

export const hairChangeInput = z.object({
  image: z.string().regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, "Upload a JPG, PNG or WebP photo")
    .refine((s) => Math.floor((s.length - s.indexOf(",") - 1) * 0.75) <= MAX_IMAGE_BYTES, "Photo must be 6 MB or smaller"),
  target_hairstyle: z.enum(TARGET_HAIRSTYLES).optional(),
  hair_color: z.enum(HAIR_COLORS).optional(),
  aspect_ratio: z.object({ ratio: z.enum(ASPECT_RATIOS) }).optional(),
});
export type HairChangeInput = z.infer<typeof hairChangeInput>;
