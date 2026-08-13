"use server";

import { revalidatePath } from "next/cache";
import { registerUnitSchema } from "@/features/inventory/schemas/unit.schema";
import { getActivityContext, logActivity } from "@/services/activity.service";

export type UnitActionState = {
  error?: string;
  message?: string;
};

export async function registerUnitAction(
  _prevState: UnitActionState,
  formData: FormData,
): Promise<UnitActionState> {
  const parsed = registerUnitSchema.safeParse({
    product_id: formData.get("product_id"),
    imei1: formData.get("imei1"),
    imei2: formData.get("imei2") || undefined,
    cost_price: formData.get("cost_price") || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid unit details.",
    };
  }

  try {
    const { supabase, businessId, userId, actorName } =
      await getActivityContext();

    const { product_id, imei1, imei2, cost_price } = parsed.data;

    const { data: product } = await supabase
      .from("products")
      .select("id, name, sku")
      .eq("id", product_id)
      .eq("business_id", businessId)
      .eq("is_deleted", false)
      .maybeSingle();

    const { data: unitId, error } = await supabase.rpc(
      "record_unit_stock_in",
      {
        p_product_id: product_id,
        p_imei1: imei1,
        p_imei2: imei2 || null,
        p_cost_price: cost_price ?? null,
      },
    );

    if (error) {
      const message = error.message.toLowerCase();

      if (message.includes("already registered")) {
        return {
          error: "This IMEI is already registered against a product.",
        };
      }

      return { error: error.message };
    }

    await logActivity({
      businessId,
      actorId: userId,
      actorName,
      action: "unit.registered",
      entityType: "product_unit",
      entityId: typeof unitId === "string" ? unitId : null,
      entityLabel: product?.name ?? "Unit",
      summary: `Registered a unit (IMEI ${imei1}) for ${
        product?.name ?? "a product"
      }.`,
      metadata: {
        unit_id: unitId,
        product_id,
        product_name: product?.name ?? null,
        product_sku: product?.sku ?? null,
        imei1,
        imei2: imei2 || null,
      },
    });

    revalidatePath("/dashboard/inventory");
    revalidatePath("/dashboard/purchases");
    revalidatePath("/dashboard/activity");
    revalidatePath("/dashboard");

    return { message: "Unit registered successfully." };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Could not register unit.",
    };
  }
}

export type ScannedUnit = {
  id: string;
  imei1: string;
  imei2: string | null;
  product_id: string;
  product_name: string;
  product_sku: string | null;
  selling_price: number;
};

export async function lookupUnitByImeiAction(
  imei: string,
): Promise<{ unit?: ScannedUnit; error?: string }> {
  const trimmed = imei.trim();

  if (!trimmed) {
    return { error: "Scan or enter an IMEI." };
  }

  const { supabase } = await getActivityContext();

  const { data, error } = await supabase
    .from("product_units")
    .select(
      `
      id,
      imei1,
      imei2,
      status,
      product_id,
      products ( name, sku, selling_price )
    `,
    )
    .eq("imei1", trimmed)
    .maybeSingle();

  if (error) {
    return { error: error.message };
  }

  if (!data) {
    return { error: "No unit found with that IMEI." };
  }

  if (data.status !== "in_stock") {
    return { error: "This unit has already been sold." };
  }

  const product = Array.isArray(data.products)
    ? data.products[0]
    : data.products;

  if (!product) {
    return { error: "That unit's product could not be found." };
  }

  return {
    unit: {
      id: data.id,
      imei1: data.imei1,
      imei2: data.imei2,
      product_id: data.product_id,
      product_name: product.name,
      product_sku: product.sku ?? null,
      selling_price: Number(product.selling_price),
    },
  };
}
