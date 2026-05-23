"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { purchaseSchema } from "@/features/purchases/schemas/purchase.schema";

export type PurchaseActionState = {
  error?: string;
  message?: string;
};

async function requireSignedInSupabase() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    redirect("/login");
  }

  return supabase;
}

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

  const supabase = await requireSignedInSupabase();

  const { product_id, quantity, cost_price } = parsed.data;

  const { error } = await supabase.rpc("record_stock_in", {
    p_product_id: product_id,
    p_quantity: quantity,
    p_cost_price: cost_price,
  });

  if (error) {
    return {
      error: error.message,
    };
  }

  revalidatePath("/dashboard/purchases");
  revalidatePath("/dashboard/inventory");
  revalidatePath("/dashboard");

  return {
    message: "Stock-in recorded successfully.",
  };
}

export async function softDeleteStockInAction(
  purchaseItemId: string,
): Promise<void> {
  const supabase = await requireSignedInSupabase();

  const { error } = await supabase.rpc("soft_delete_stock_in", {
    p_purchase_item_id: purchaseItemId,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard/purchases");
  revalidatePath("/dashboard/purchases/deleted");
  revalidatePath("/dashboard/inventory");
  revalidatePath("/dashboard");
}
