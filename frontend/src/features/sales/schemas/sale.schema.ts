import { z } from "zod";

export const saleItemSchema = z
  .object({
    product_id: z.string().uuid("Invalid product selected."),
    quantity: z.coerce
      .number()
      .int("Quantity must be a whole number.")
      .min(1, "Quantity must be at least 1."),
    selling_price: z.coerce
      .number()
      .min(0, "Selling price cannot be negative."),
    // Captured at the point of sale for phones (any phone — feature or
    // smart — since IMEI on the receipt is the evidence trail). Never
    // required at stock-in. Up to 3 slots to cover dual and triple-SIM
    // feature phones — imei1 is the only one that's ever required.
    imei1: z.string().trim().min(5).max(32).optional(),
    imei2: z.string().trim().max(32).optional(),
    imei3: z.string().trim().max(32).optional(),
    colour: z.string().trim().max(40).optional(),
  })
  .refine((item) => !item.imei1 || item.quantity === 1, {
    message: "A device sold by IMEI must be sold one at a time.",
    path: ["quantity"],
  });

export const saleSchema = z.object({
  payment_status: z.enum(["paid", "pending"]),
  customer_name: z.string().optional(),
  customer_phone: z.string().optional(),
  items: z.array(saleItemSchema).min(1, "Add at least one item to the sale."),
});

export type SaleSchema = z.infer<typeof saleSchema>;
