"use server";

import { revalidatePath } from "next/cache";
import { productSchema } from "@/features/inventory/schemas/product.schema";
import {
  enforceProductLimit,
  getCurrentBusinessContext,
  getSubscriptionOrThrow,
} from "@/services/subscription.service";
import { getActivityContext, logActivity } from "@/services/activity.service";
import { parseCsv } from "@/lib/csv";

export type InventoryActionState = {
  error?: string;
  message?: string;
};

function cleanText(value: unknown) {
  const text = String(value ?? "").trim();
  return text.length > 0 ? text : null;
}

export async function createProductAction(
  _prevState: InventoryActionState,
  formData: FormData,
): Promise<InventoryActionState> {
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    sku: formData.get("sku"),
    description: formData.get("description"),
    quantity: formData.get("quantity"),
    cost_price: formData.get("cost_price"),
    selling_price: formData.get("selling_price"),
    low_stock_threshold: formData.get("low_stock_threshold"),
    category: formData.get("category") || "other",
    phone_type: formData.get("phone_type") || undefined,
    ram_gb: formData.get("ram_gb") || undefined,
    rom_gb: formData.get("rom_gb") || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid product details.",
    };
  }

  try {
    const { supabase, businessId, userId, actorName } =
      await enforceProductLimit();

    const values = parsed.data;

    const productPayload = {
      business_id: businessId,
      name: values.name.trim(),
      sku: cleanText(values.sku)?.toUpperCase() ?? null,
      description: cleanText(values.description),
      quantity: values.quantity,
      cost_price: values.cost_price,
      selling_price: values.selling_price,
      low_stock_threshold: values.low_stock_threshold,
      category: values.category,
      phone_type: values.category === "phone" ? values.phone_type : null,
      ram_gb:
        values.category === "phone" && values.phone_type === "smartphone"
          ? values.ram_gb
          : null,
      rom_gb:
        values.category === "phone" && values.phone_type === "smartphone"
          ? values.rom_gb
          : null,
    };

    const { data: product, error } = await supabase
      .from("products")
      .insert(productPayload)
      .select("id, name, sku, quantity, cost_price, selling_price")
      .single();

    if (error) {
      const message = error.message.toLowerCase();

      if (message.includes("duplicate")) {
        return {
          error: "A product with this SKU already exists.",
        };
      }

      if (message.includes("product limit reached")) {
        return {
          error:
            "Product limit reached. Upgrade your plan to add more products.",
        };
      }

      if (message.includes("subscription is not active")) {
        return {
          error:
            "Your subscription is not active. Please renew or upgrade your plan.",
        };
      }

      return {
        error: error.message,
      };
    }

    if (product) {
      await logActivity({
        businessId,
        actorId: userId,
        actorName,
        action: "product.created",
        entityType: "product",
        entityId: product.id,
        entityLabel: product.name,
        summary: `Created product ${product.name}.`,
        metadata: {
          sku: product.sku,
          quantity: product.quantity,
          cost_price: product.cost_price,
          selling_price: product.selling_price,
        },
      });
    }

    revalidatePath("/dashboard/inventory");
    revalidatePath("/dashboard/activity");
    revalidatePath("/dashboard");

    return {
      message: "Product added successfully.",
    };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Could not create product.",
    };
  }
}

export async function updateProductAction(
  productId: string,
  _prevState: InventoryActionState,
  formData: FormData,
): Promise<InventoryActionState> {
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    sku: formData.get("sku"),
    description: formData.get("description"),
    quantity: formData.get("quantity"),
    cost_price: formData.get("cost_price"),
    selling_price: formData.get("selling_price"),
    low_stock_threshold: formData.get("low_stock_threshold"),
    // category/phone_type are set once at creation and aren't editable
    // here, so we don't collect them from this form. ram_gb/rom_gb can
    // still be corrected later (e.g. you mis-entered ROM), so those do
    // come from the edit form when present.
    category: "other",
    ram_gb: formData.get("ram_gb") || undefined,
    rom_gb: formData.get("rom_gb") || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid product details.",
    };
  }

  try {
    const { supabase, businessId, userId, actorName } =
      await getActivityContext();

    const values = parsed.data;

    const { data: oldProduct, error: oldProductError } = await supabase
      .from("products")
      .select(
        "id, name, sku, description, quantity, cost_price, selling_price, low_stock_threshold, category, phone_type, ram_gb, rom_gb",
      )
      .eq("id", productId)
      .eq("business_id", businessId)
      .eq("is_deleted", false)
      .maybeSingle();

    if (oldProductError || !oldProduct) {
      return {
        error: "Product not found.",
      };
    }

    const updatedPayload = {
      name: values.name.trim(),
      sku: cleanText(values.sku)?.toUpperCase() ?? null,
      description: cleanText(values.description),
      quantity: values.quantity,
      cost_price: values.cost_price,
      selling_price: values.selling_price,
      low_stock_threshold: values.low_stock_threshold,
      // category/phone_type intentionally omitted — left untouched.
      ram_gb:
        oldProduct.phone_type === "smartphone"
          ? (values.ram_gb ?? oldProduct.ram_gb)
          : oldProduct.ram_gb,
      rom_gb:
        oldProduct.phone_type === "smartphone"
          ? (values.rom_gb ?? oldProduct.rom_gb)
          : oldProduct.rom_gb,
    };

    const { data: updatedProduct, error } = await supabase
      .from("products")
      .update(updatedPayload)
      .eq("id", productId)
      .eq("business_id", businessId)
      .eq("is_deleted", false)
      .select(
        "id, name, sku, description, quantity, cost_price, selling_price, low_stock_threshold",
      )
      .single();

    if (error) {
      if (error.message.toLowerCase().includes("duplicate")) {
        return {
          error: "A product with this SKU already exists.",
        };
      }

      return {
        error: error.message,
      };
    }

    await logActivity({
      businessId,
      actorId: userId,
      actorName,
      action: "product.updated",
      entityType: "product",
      entityId: productId,
      entityLabel: updatedProduct.name,
      summary: `Updated product ${updatedProduct.name}.`,
      metadata: {
        before: oldProduct,
        after: updatedProduct,
      },
    });

    revalidatePath("/dashboard/inventory");
    revalidatePath(`/dashboard/inventory/${productId}/edit`);
    revalidatePath("/dashboard/activity");
    revalidatePath("/dashboard");

    return {
      message: "Product updated successfully.",
    };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Could not update product.",
    };
  }
}

export async function softDeleteProductAction(
  productId: string,
): Promise<void> {
  const { supabase, businessId, userId, actorName } =
    await getActivityContext();

  const { data: product } = await supabase
    .from("products")
    .select("id, name, sku, quantity")
    .eq("id", productId)
    .eq("business_id", businessId)
    .maybeSingle();

  await supabase
    .from("products")
    .update({
      is_deleted: true,
    })
    .eq("id", productId)
    .eq("business_id", businessId);

  if (product) {
    await logActivity({
      businessId,
      actorId: userId,
      actorName,
      action: "product.deleted",
      entityType: "product",
      entityId: product.id,
      entityLabel: product.name,
      summary: `Deleted product ${product.name} from active inventory.`,
      metadata: {
        sku: product.sku,
        quantity: product.quantity,
      },
    });
  }

  revalidatePath("/dashboard/inventory");
  revalidatePath("/dashboard/activity");
  revalidatePath("/dashboard");
}

export async function importProductsAction(
  _prevState: InventoryActionState,
  formData: FormData,
): Promise<InventoryActionState> {
  try {
    const file = formData.get("csv_file");

    if (!(file instanceof File)) {
      return {
        error: "Upload a valid CSV file.",
      };
    }

    if (!file.name.toLowerCase().endsWith(".csv")) {
      return {
        error: "Only CSV files are allowed.",
      };
    }

    const csvText = await file.text();
    const rows = parseCsv(csvText);

    if (rows.length === 0) {
      return {
        error: "CSV file is empty.",
      };
    }

    if (rows.length > 500) {
      return {
        error: "You can import a maximum of 500 products at once.",
      };
    }

    const { supabase, businessId, userId, actorName } =
      await getCurrentBusinessContext();

    const subscription = await getSubscriptionOrThrow(supabase, businessId);

    const { count: productsUsed, error: countError } = await supabase
      .from("products")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("business_id", businessId)
      .eq("is_deleted", false);

    if (countError) {
      return {
        error: countError.message,
      };
    }

    const productLimit = subscription.product_limit ?? 25;

    if ((productsUsed ?? 0) + rows.length > productLimit) {
      return {
        error: `Import blocked. This would exceed your product limit of ${productLimit}.`,
      };
    }

    const productsToInsert = rows.map((row, index) => {
      const rowNumber = index + 2;

      const name = row.name?.trim();
      const costPrice = Number(String(row.cost_price ?? "").replace(/,/g, ""));
      const sellingPrice = Number(
        String(row.selling_price ?? "").replace(/,/g, ""),
      );

      const quantity = Number(String(row.quantity || "0").replace(/,/g, ""));
      const lowStockThreshold = Number(
        String(row.low_stock_threshold || "5").replace(/,/g, ""),
      );

      if (!name) {
        throw new Error(`Row ${rowNumber}: product name is required.`);
      }

      if (!Number.isFinite(quantity) || quantity < 0) {
        throw new Error(`Row ${rowNumber}: quantity must be 0 or more.`);
      }

      if (!Number.isFinite(costPrice) || costPrice < 0) {
        throw new Error(`Row ${rowNumber}: cost_price must be 0 or more.`);
      }

      if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
        throw new Error(`Row ${rowNumber}: selling_price must be 0 or more.`);
      }

      if (!Number.isFinite(lowStockThreshold) || lowStockThreshold < 0) {
        throw new Error(
          `Row ${rowNumber}: low_stock_threshold must be 0 or more.`,
        );
      }

      const rawCategory = row.category?.trim().toLowerCase();
      const category = rawCategory === "phone" ? "phone" : "other";

      let phoneType: "feature" | "smartphone" | null = null;
      let ramGb: number | null = null;
      let romGb: number | null = null;

      if (category === "phone") {
        const rawPhoneType = row.phone_type?.trim().toLowerCase();

        if (rawPhoneType !== "feature" && rawPhoneType !== "smartphone") {
          throw new Error(
            `Row ${rowNumber}: category is "phone", so phone_type must be "feature" or "smartphone".`,
          );
        }

        phoneType = rawPhoneType;

        if (phoneType === "smartphone") {
          ramGb = Number(String(row.ram_gb ?? "").replace(/,/g, ""));
          romGb = Number(String(row.rom_gb ?? "").replace(/,/g, ""));

          if (!Number.isFinite(ramGb) || ramGb <= 0) {
            throw new Error(
              `Row ${rowNumber}: smartphones need a valid ram_gb value.`,
            );
          }

          if (!Number.isFinite(romGb) || romGb <= 0) {
            throw new Error(
              `Row ${rowNumber}: smartphones need a valid rom_gb value.`,
            );
          }
        }
      }

      return {
        business_id: businessId,
        name,
        sku: row.sku?.trim() ? row.sku.trim().toUpperCase() : null,
        description: row.description?.trim() || null,
        category,
        phone_type: phoneType,
        ram_gb: ramGb,
        rom_gb: romGb,
        quantity,
        cost_price: costPrice,
        selling_price: sellingPrice,
        low_stock_threshold: lowStockThreshold,
      };
    });

    const { data: insertedProducts, error } = await supabase
      .from("products")
      .insert(productsToInsert)
      .select("id, name, sku, quantity, cost_price, selling_price");

    if (error) {
      const message = error.message.toLowerCase();

      if (message.includes("duplicate")) {
        return {
          error:
            "Import failed because one or more SKUs already exist. Check your CSV and try again.",
        };
      }

      if (message.includes("product limit reached")) {
        return {
          error:
            "Product limit reached. Upgrade your plan to add more products.",
        };
      }

      return {
        error: error.message,
      };
    }

    await logActivity({
      businessId,
      actorId: userId,
      actorName,
      action: "product.imported",
      entityType: "product",
      entityId: null,
      entityLabel: "CSV import",
      summary: `Imported ${insertedProducts?.length ?? 0} product(s) from CSV.`,
      metadata: {
        count: insertedProducts?.length ?? 0,
        products: insertedProducts ?? [],
      },
    });

    revalidatePath("/dashboard/inventory");
    revalidatePath("/dashboard/activity");
    revalidatePath("/dashboard");

    return {
      message: `Imported ${insertedProducts?.length ?? 0} product(s) successfully.`,
    };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Could not import products.",
    };
  }
}
