import { z } from "zod";

export const saleItemSchema = z.object({
  product_id: z.string().uuid("Invalid product selected."),
  quantity: z.coerce
    .number()
    .int("Quantity must be a whole number.")
    .min(1, "Quantity must be at least 1."),
  selling_price: z.coerce.number().min(0, "Selling price cannot be negative."),
  // Set when this line item is a scanned serialized unit (e.g. a phone
  // sold by IMEI). Optional — ordinary quantity-based items omit it.
  unit_id: z.string().uuid().optional(),
});

export const saleSchema = z.object({
  payment_status: z.enum(["paid", "pending"]),
  customer_name: z.string().optional(),
  customer_phone: z.string().optional(),
  items: z.array(saleItemSchema).min(1, "Add at least one item to the sale."),
});

export type SaleSchema = z.infer<typeof saleSchema>;
