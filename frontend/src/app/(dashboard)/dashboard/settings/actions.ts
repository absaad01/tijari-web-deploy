"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { normalizeNigerianPhone } from "@/lib/phone";

export type SettingsActionState = {
  error?: string;
  message?: string;
};

const businessProfileSchema = z.object({
  full_name: z.string().min(2, "Full name is required."),
  business_name: z.string().min(2, "Business name is required."),
  business_phone: z.string().optional(),
  business_address: z.string().optional(),
});

const dashboardPreferencesSchema = z.object({
  show_inventory_worth: z.boolean(),
  show_sales_summary: z.boolean(),
  show_purchase_summary: z.boolean(),
  show_profit_summary: z.boolean(),
  show_low_stock_alerts: z.boolean(),
});

function cleanOptionalText(value: unknown) {
  const text = String(value ?? "").trim();
  return text.length > 0 ? text : null;
}

function normalizeOptionalPhone(value: unknown) {
  const phone = cleanOptionalText(value);

  if (!phone) return null;

  return normalizeNigerianPhone(phone);
}

export async function updateBusinessProfileAction(
  _prevState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const parsed = businessProfileSchema.safeParse({
    full_name: formData.get("full_name"),
    business_name: formData.get("business_name"),
    business_phone: formData.get("business_phone"),
    business_address: formData.get("business_address"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid business details.",
    };
  }

  const { supabase, userId } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("business_id")
    .eq("id", userId)
    .single();

  if (!profile?.business_id) {
    return {
      error: "Business workspace not found.",
    };
  }

  let normalizedPhone: string | null = null;

  try {
    normalizedPhone = normalizeOptionalPhone(parsed.data.business_phone);
  } catch {
    return {
      error: "Enter a valid Nigerian phone number.",
    };
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.full_name.trim(),
      phone: normalizedPhone,
    })
    .eq("id", userId);

  if (profileError) {
    return {
      error: profileError.message,
    };
  }

  const { error: businessError } = await supabase
    .from("businesses")
    .update({
      name: parsed.data.business_name.trim(),
      phone: normalizedPhone,
      address: cleanOptionalText(parsed.data.business_address),
    })
    .eq("id", profile.business_id);

  if (businessError) {
    return {
      error: businessError.message,
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/invoices");
  revalidatePath("/dashboard/sales");

  return {
    message: "Business profile updated successfully.",
  };
}

export async function updateDashboardPreferencesAction(
  _prevState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const parsed = dashboardPreferencesSchema.safeParse({
    show_inventory_worth: formData.get("show_inventory_worth") === "on",
    show_sales_summary: formData.get("show_sales_summary") === "on",
    show_purchase_summary: formData.get("show_purchase_summary") === "on",
    show_profit_summary: formData.get("show_profit_summary") === "on",
    show_low_stock_alerts: formData.get("show_low_stock_alerts") === "on",
  });

  if (!parsed.success) {
    return {
      error: "Invalid dashboard preferences.",
    };
  }

  const { supabase, userId } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("business_id")
    .eq("id", userId)
    .single();

  if (!profile?.business_id) {
    return {
      error: "Business workspace not found.",
    };
  }

  const { error } = await supabase
    .from("dashboard_preferences")
    .update(parsed.data)
    .eq("business_id", profile.business_id);

  if (error) {
    return {
      error: error.message,
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings");

  return {
    message: "Dashboard preferences updated successfully.",
  };
}
