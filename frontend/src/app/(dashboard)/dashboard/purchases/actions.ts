"use server";

import { revalidatePath } from "next/cache";
import { purchaseSchema } from "@/features/purchases/schemas/purchase.schema";
import { getActivityContext, logActivity } from "@/services/activity.service";

export type PurchaseActionState = {
  error?: string;
  message?: string;
};

export async function createPurchaseAction(
  _prevState: PurchaseActionState,
  formData: FormData,
): Promise<PurchaseActionState> {
  const parsed = purchaseSchema.safeParse({
    product_id: formData.get("product_id"),
    quantity: formData.get("quantity"),
    cost_price: formData.get("cost_price"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid purchase details.",
    };
  }

  try {
    const { supabase, businessId, userId, actorName } =
      await getActivityContext();

    const { product_id, quantity, cost_price } = parsed.data;

    const { data: product } = await supabase
      .from("products")
      .select("id, name, sku")
      .eq("id", product_id)
      .eq("business_id", businessId)
      .eq("is_deleted", false)
      .maybeSingle();

    const { data: purchaseId, error } = await supabase.rpc("record_stock_in", {
      p_product_id: product_id,
      p_quantity: quantity,
      p_cost_price: cost_price,
    });

    if (error) {
      return {
        error: error.message,
      };
    }

    await logActivity({
      businessId,
      actorId: userId,
      actorName,
      action: "stock_in.recorded",
      entityType: "purchase",
      entityId: typeof purchaseId === "string" ? purchaseId : null,
      entityLabel: product?.name ?? "Stock-in",
      summary: `Recorded stock-in of ${quantity} unit(s) for ${
        product?.name ?? "a product"
      }.`,
      metadata: {
        purchase_id: purchaseId,
        product_id,
        product_name: product?.name ?? null,
        product_sku: product?.sku ?? null,
        quantity,
        cost_price,
        total_cost: quantity * cost_price,
      },
    });

    revalidatePath("/dashboard/purchases");
    revalidatePath("/dashboard/purchases/deleted");
    revalidatePath("/dashboard/inventory");
    revalidatePath("/dashboard/activity");
    revalidatePath("/dashboard");

    return {
      message: "Stock-in recorded successfully.",
    };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Could not record stock-in.",
    };
  }
}

export async function softDeleteStockInAction(
  purchaseItemId: string,
): Promise<void> {
  const { supabase, businessId, userId, actorName } =
    await getActivityContext();

  const { data: item } = await supabase
    .from("purchase_items")
    .select(
      `
      id,
      purchase_id,
      product_id,
      product_name,
      product_sku,
      quantity,
      cost_price,
      total_cost
    `,
    )
    .eq("id", purchaseItemId)
    .eq("business_id", businessId)
    .eq("is_deleted", false)
    .maybeSingle();

  const { error } = await supabase.rpc("soft_delete_stock_in", {
    p_purchase_item_id: purchaseItemId,
  });

  if (error) {
    throw new Error(error.message);
  }

  if (item) {
    await logActivity({
      businessId,
      actorId: userId,
      actorName,
      action: "stock_in.deleted",
      entityType: "purchase",
      entityId: item.purchase_id,
      entityLabel: item.product_name,
      summary: `Deleted stock-in record for ${item.product_name}; ${item.quantity} unit(s) reversed.`,
      metadata: {
        purchase_item_id: item.id,
        purchase_id: item.purchase_id,
        product_id: item.product_id,
        product_name: item.product_name,
        product_sku: item.product_sku,
        quantity: item.quantity,
        cost_price: item.cost_price,
        total_cost: item.total_cost,
      },
    });
  }

  revalidatePath("/dashboard/purchases");
  revalidatePath("/dashboard/purchases/deleted");
  revalidatePath("/dashboard/inventory");
  revalidatePath("/dashboard/activity");
  revalidatePath("/dashboard");
}
