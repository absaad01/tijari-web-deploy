"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { saleSchema } from "@/features/sales/schemas/sale.schema";

export type SaleActionState = {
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

export async function createSaleAction(
  _prevState: SaleActionState,
  formData: FormData,
): Promise<SaleActionState> {
  const rawItems = String(formData.get("items") ?? "[]");

  let items: unknown;

  try {
    items = JSON.parse(rawItems);
  } catch {
    return {
      error: "Invalid sale items.",
    };
  }

  const parsed = saleSchema.safeParse({
    payment_status: formData.get("payment_status"),
    items,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid sale details.",
    };
  }

  const supabase = await requireSignedInSupabase();

  const { error } = await supabase.rpc("record_sale", {
    p_items: parsed.data.items,
    p_payment_status: parsed.data.payment_status,
  });

  if (error) {
    return {
      error: error.message,
    };
  }

  revalidatePath("/dashboard/sales");
  revalidatePath("/dashboard/sales/deleted");
  revalidatePath("/dashboard/inventory");
  revalidatePath("/dashboard");

  return {
    message: "Sale recorded successfully.",
  };
}

export async function voidSaleAction(saleId: string): Promise<void> {
  const supabase = await requireSignedInSupabase();

  const { error } = await supabase.rpc("void_sale", {
    p_sale_id: saleId,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard/sales");
  revalidatePath("/dashboard/sales/deleted");
  revalidatePath("/dashboard/inventory");
  revalidatePath("/dashboard");
}
