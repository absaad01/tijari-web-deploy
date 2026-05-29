"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { saleSchema } from "@/features/sales/schemas/sale.schema";
import { enforceMonthlySalesLimit } from "@/services/subscription.service";
import { getActivityContext, logActivity } from "@/services/activity.service";
import { normalizeNigerianPhone } from "@/lib/phone";

export type SaleActionState = {
  error?: string;
  message?: string;
};

async function requireSignedInSupabase() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    throw new Error("You must be logged in.");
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

  let enforcement: Awaited<ReturnType<typeof enforceMonthlySalesLimit>>;

  try {
    enforcement = await enforceMonthlySalesLimit();
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Could not verify your subscription limit.",
    };
  }

  const { supabase, businessId, userId, actorName } = enforcement;

  let normalizedCustomerPhone: string | null = null;

  if (parsed.data.customer_phone?.trim()) {
    try {
      normalizedCustomerPhone = normalizeNigerianPhone(
        parsed.data.customer_phone.trim(),
      );
    } catch {
      return {
        error: "Enter a valid Nigerian customer phone number.",
      };
    }
  }

  const { data: saleId, error } = await supabase.rpc("record_sale", {
    p_items: parsed.data.items,
    p_payment_status: parsed.data.payment_status,
    p_customer_name: parsed.data.customer_name?.trim() || null,
    p_customer_phone: normalizedCustomerPhone,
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

  if (typeof saleId === "string") {
    const { data: sale } = await supabase
      .from("sales")
      .select(
        `
        id,
        sale_number,
        payment_status,
        customer_name,
        customer_phone,
        total_amount,
        total_profit,
        created_at
      `,
      )
      .eq("id", saleId)
      .eq("business_id", businessId)
      .single();

    const { data: saleItems } = await supabase
      .from("sale_items")
      .select(
        `
        id,
        product_id,
        product_name,
        product_sku,
        quantity,
        selling_price,
        cost_price,
        total_amount,
        profit
      `,
      )
      .eq("sale_id", saleId)
      .eq("business_id", businessId);

    await logActivity({
      businessId,
      actorId: userId,
      actorName,
      action: "sale.recorded",
      entityType: "sale",
      entityId: saleId,
      entityLabel: sale?.sale_number ?? "Sale",
      summary: `Recorded sale ${
        sale?.sale_number ?? ""
      } worth ₦${Number(sale?.total_amount ?? 0).toLocaleString("en-NG")}.`,
      metadata: {
        sale,
        items: saleItems ?? parsed.data.items,
      },
    });
  }

  revalidatePath("/dashboard/sales");
  revalidatePath("/dashboard/invoices");
  revalidatePath("/dashboard/sales/deleted");
  revalidatePath("/dashboard/inventory");
  revalidatePath("/dashboard/activity");
  revalidatePath("/dashboard");

  return {
    message: "Sale recorded successfully.",
  };
}

export async function voidSaleAction(saleId: string): Promise<void> {
  const { supabase, businessId, userId, actorName } =
    await getActivityContext();

  const { data: sale } = await supabase
    .from("sales")
    .select(
      `
      id,
      sale_number,
      payment_status,
      customer_name,
      customer_phone,
      total_amount,
      total_profit,
      created_at
    `,
    )
    .eq("id", saleId)
    .eq("business_id", businessId)
    .eq("is_deleted", false)
    .single();

  const { data: saleItems } = await supabase
    .from("sale_items")
    .select(
      `
      id,
      product_id,
      product_name,
      product_sku,
      quantity,
      selling_price,
      cost_price,
      total_amount,
      profit
    `,
    )
    .eq("sale_id", saleId)
    .eq("business_id", businessId)
    .eq("is_deleted", false);

  const { error } = await supabase.rpc("void_sale", {
    p_sale_id: saleId,
  });

  if (error) {
    throw new Error(error.message);
  }

  if (sale) {
    await logActivity({
      businessId,
      actorId: userId,
      actorName,
      action: "sale.voided",
      entityType: "sale",
      entityId: sale.id,
      entityLabel: sale.sale_number,
      summary: `Voided sale ${sale.sale_number}; stock was restored.`,
      metadata: {
        sale,
        items: saleItems ?? [],
      },
    });
  }

  revalidatePath("/dashboard/sales");
  revalidatePath("/dashboard/sales/deleted");
  revalidatePath("/dashboard/inventory");
  revalidatePath("/dashboard/activity");
  revalidatePath("/dashboard");
}
