import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(2, "Product name must be at least 2 characters."),
  sku: z.string().optional(),
  description: z.string().optional(),

  quantity: z.coerce
    .number()
    .int("Quantity must be a whole number.")
    .min(0, "Quantity cannot be negative."),

  cost_price: z.coerce.number().min(0, "Cost price cannot be negative."),

  selling_price: z.coerce.number().min(0, "Selling price cannot be negative."),

  low_stock_threshold: z.coerce
    .number()
    .int("Low stock threshold must be a whole number.")
    .min(0, "Low stock threshold cannot be negative."),
});

export type ProductSchema = z.infer<typeof productSchema>;
