import { z } from "zod";

export const registerUnitSchema = z.object({
  product_id: z.string().uuid("Select a valid product."),

  imei1: z
    .string()
    .trim()
    .min(5, "Enter a valid IMEI.")
    .max(32, "IMEI looks too long — check the scan."),

  imei2: z
    .string()
    .trim()
    .max(32, "Second IMEI looks too long — check the scan.")
    .optional()
    .or(z.literal("")),

  cost_price: z.coerce
    .number()
    .min(0, "Cost price cannot be negative.")
    .optional(),
});

export type RegisterUnitSchema = z.infer<typeof registerUnitSchema>;
