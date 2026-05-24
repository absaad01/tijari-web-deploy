"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { saleSchema } from "@/features/sales/schemas/sale.schema";
import { enforceMonthlySalesLimit } from "@/services/subscription.service";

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
    customer_name: String(formData.get("customer_name") ?? ""),
    customer_phone: String(formData.get("customer_phone") ?? ""),
    items,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid sale details.",
    };
  }

  let supabase;

  try {
    const enforcement = await enforceMonthlySalesLimit();
    supabase = enforcement.supabase;
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Could not verify your subscription limit.",
    };
  }

  const { error } = await supabase.rpc("record_sale", {
    p_items: parsed.data.items,
    p_payment_status: parsed.data.payment_status,
    p_customer_name: parsed.data.customer_name?.trim() || null,
    p_customer_phone: parsed.data.customer_phone?.trim() || null,
  });

  if (error) {
    const message = error.message.toLowerCase();

    if (message.includes("monthly sales limit reached")) {
      return {
        error:
          "Monthly sales limit reached. Upgrade your plan to record more sales.",
      };
    }

    if (message.includes("subscription is not active")) {
      return {
        error:
          "Your subscription is not active. Please renew or upgrade your plan.",
      };
    }

    if (message.includes("insufficient stock")) {
      return {
        error: error.message,
      };
    }

    return {
      error: error.message,
    };
  }

  revalidatePath("/dashboard/sales");
  revalidatePath("/dashboard/invoices");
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
