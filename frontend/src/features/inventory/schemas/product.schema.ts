import { z } from "zod";

const baseProductFields = {
  name: z.string().min(2, "Product name must be at least 2 characters."),
  sku: z.string().optional(),
  description: z.string().optional(),

  quantity: z.coerce
    .number()
    .int("Quantity must be a whole number.")
    .min(0, "Quantity cannot be negative."),

  cost_price: z.coerce.number().min(0, "Cost price cannot be negative."),

  selling_price: z.coerce
    .number()
    .min(0, "Selling price cannot be negative."),

  low_stock_threshold: z.coerce
    .number()
    .int("Low stock threshold must be a whole number.")
    .min(0, "Low stock threshold cannot be negative."),
};

export const productSchema = z
  .object({
    ...baseProductFields,
    category: z.enum(["phone", "other"]).default("other"),
    phone_type: z.enum(["feature", "smartphone"]).optional(),
    ram_gb: z.coerce.number().int().min(1).optional(),
    rom_gb: z.coerce.number().int().min(1).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.category === "phone" && !data.phone_type) {
      ctx.addIssue({
        code: "custom",
        message: "Select feature phone or smartphone.",
        path: ["phone_type"],
      });
    }

    if (data.category === "phone" && data.phone_type === "smartphone") {
      if (!data.ram_gb) {
        ctx.addIssue({
          code: "custom",
          message: "RAM is required for smartphones.",
          path: ["ram_gb"],
        });
      }
      if (!data.rom_gb) {
        ctx.addIssue({
          code: "custom",
          message: "ROM is required for smartphones.",
          path: ["rom_gb"],
        });
      }
    }
  });

export type ProductSchema = z.infer<typeof productSchema>;
