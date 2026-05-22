import { z } from "zod";

export const purchaseSchema = z.object({
  product_id: z.string().uuid("Select a valid product."),

  quantity: z.coerce
    .number()
    .int("Quantity must be a whole number.")
    .min(1, "Quantity must be at least 1."),

  cost_price: z.coerce.number().min(0, "Cost price cannot be negative."),
});

export type PurchaseSchema = z.infer<typeof purchaseSchema>;
