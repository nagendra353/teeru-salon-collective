import { z } from "zod";

export const customerSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80, "Name is too long"),
  phone: z.string().trim().regex(/^(\+91[\s-]?)?[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
});

/** Points earned: 1 point per ₹10 spent (demo rule). */
export const pointsFor = (price: number) => Math.floor(price / 10);
