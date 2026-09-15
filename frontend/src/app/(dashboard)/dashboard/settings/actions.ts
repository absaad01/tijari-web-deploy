"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { normalizeNigerianPhone } from "@/lib/phone";
import { logActivity, getActivityContext } from "@/services/activity.service";
import { createAdminClient } from "@/lib/supabase/admin";

export type SettingsActionState = {
  error?: string;
  message?: string;
};

const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2MB — generous for a logo that's
// already been resized client-side before it gets here.
const ALLOWED_LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

export async function uploadLogoAction(
  _prevState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  try {
    const { userId } = await requireUser();
    const adminSupabase = createAdminClient();

    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("business_id")
      .eq("id", userId)
      .single();

    const businessId = profile?.business_id as string | undefined;

    if (!businessId) {
      return { error: "Business workspace not found." };
    }

    const file = formData.get("logo");

    if (!(file instanceof File) || file.size === 0) {
      return { error: "Choose an image to upload." };
    }

    if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
      return { error: "Logo must be a PNG, JPEG, or WEBP image." };
    }

    if (file.size > MAX_LOGO_BYTES) {
      return { error: "Logo must be under 2MB." };
    }

    const extension = file.type === "image/png" ? "png" : "jpg";
    // Fixed filename per business (not a random name) so re-uploading
    // always overwrites the same object instead of piling up orphaned
    // files in storage every time someone changes their logo.
    const path = `${businessId}/logo.${extension}`;

    const { error: uploadError } = await adminSupabase.storage
      .from("business-logos")
      .upload(path, file, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      return { error: `Upload failed: ${uploadError.message}` };
    }

    const {
      data: { publicUrl },
    } = adminSupabase.storage.from("business-logos").getPublicUrl(path);

    // Cache-bust: same path every time means the same URL every time,
    // which means the browser (and any CDN in front of Supabase Storage)
    // may keep showing the old image after a re-upload unless the URL
    // itself changes.
    const cacheBustedUrl = `${publicUrl}?v=${Date.now()}`;

    const { error: updateError } = await adminSupabase
      .from("businesses")
      .update({ logo_url: cacheBustedUrl })
      .eq("id", businessId);

    if (updateError) {
      return { error: `Could not save logo: ${updateError.message}` };
    }

    revalidatePath("/dashboard", "layout");

    return { message: "Logo updated." };
  } catch (error) {
    // A misconfigured environment (e.g. a missing server secret) or any
    // other unexpected failure should surface as a normal inline error
    // in the form, not throw past the action and crash the render tree.
    return {
      error:
        error instanceof Error
          ? error.message
          : "Something went wrong uploading the logo.",
    };
  }
}

export async function removeLogoAction(): Promise<SettingsActionState> {
  try {
    const { userId } = await requireUser();
    const adminSupabase = createAdminClient();

    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("business_id")
      .eq("id", userId)
      .single();

    const businessId = profile?.business_id as string | undefined;

    if (!businessId) {
      return { error: "Business workspace not found." };
    }

    const { error } = await adminSupabase
      .from("businesses")
      .update({ logo_url: null })
      .eq("id", businessId);

    if (error) {
      return { error: error.message };
    }

    // Storage objects for both possible extensions — harmless if one
    // doesn't exist, the API just reports it as already gone.
    await adminSupabase.storage
      .from("business-logos")
      .remove([`${businessId}/logo.png`, `${businessId}/logo.jpg`]);

    revalidatePath("/dashboard", "layout");

    return { message: "Logo removed." };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Something went wrong removing the logo.",
    };
  }
}

const upgradeRequestSchema = z.object({
  plan: z.enum(["starter", "pro", "business"]),
});

// No payment automation yet (V1 — manual activation, same as the
// existing "Upgrade for V1" copy already says). This just makes sure
// the request doesn't vanish into nothing: it's logged to the
// business's own activity feed, and the caller (RequestUpgradeButton)
// opens a WhatsApp chat to Absaad with the details pre-filled so he
// can action it.
export async function requestUpgradeAction(rawPlan: string): Promise<{
  error?: string;
  businessName?: string;
}> {
  const parsed = upgradeRequestSchema.safeParse({ plan: rawPlan });

  if (!parsed.success) {
    return { error: "Invalid plan selected." };
  }

  const { supabase, businessId, userId, actorName } =
    await getActivityContext();

  const { data: business } = await supabase
    .from("businesses")
    .select("name")
    .eq("id", businessId)
    .single();

  const businessName = business?.name ?? "Your business";

  await logActivity({
    businessId,
    actorId: userId,
    actorName,
    action: "subscription.upgrade_requested",
    entityType: "subscription",
    summary: `${actorName} requested an upgrade to the ${parsed.data.plan} plan.`,
    metadata: { plan: parsed.data.plan },
  });

  revalidatePath("/dashboard/activity");

  return { businessName };
}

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
    .select("id, business_id, full_name, phone")
    .eq("id", userId)
    .single();

  if (!profile?.business_id) {
    return {
      error: "Business workspace not found.",
    };
  }

  const { data: business } = await supabase
    .from("businesses")
    .select("id, name, phone, address")
    .eq("id", profile.business_id)
    .single();

  if (!business) {
    return {
      error: "Business profile not found.",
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

  const updatedProfile = {
    full_name: parsed.data.full_name.trim(),
    phone: normalizedPhone,
  };

  const updatedBusiness = {
    name: parsed.data.business_name.trim(),
    phone: normalizedPhone,
    address: cleanOptionalText(parsed.data.business_address),
  };

  const { error: profileError } = await supabase
    .from("profiles")
    .update(updatedProfile)
    .eq("id", userId);

  if (profileError) {
    return {
      error: profileError.message,
    };
  }

  const { error: businessError } = await supabase
    .from("businesses")
    .update(updatedBusiness)
    .eq("id", profile.business_id);

  if (businessError) {
    return {
      error: businessError.message,
    };
  }

  await logActivity({
    businessId: profile.business_id,
    actorId: userId,
    actorName: updatedProfile.full_name,
    action: "settings.business_updated",
    entityType: "settings",
    entityId: profile.business_id,
    entityLabel: updatedBusiness.name,
    summary: "Updated business profile settings.",
    metadata: {
      before: {
        owner_name: profile.full_name,
        owner_phone: profile.phone,
        business_name: business.name,
        business_phone: business.phone,
        business_address: business.address,
      },
      after: {
        owner_name: updatedProfile.full_name,
        owner_phone: updatedProfile.phone,
        business_name: updatedBusiness.name,
        business_phone: updatedBusiness.phone,
        business_address: updatedBusiness.address,
      },
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/invoices");
  revalidatePath("/dashboard/sales");
  revalidatePath("/dashboard/activity");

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
    .select("business_id, full_name")
    .eq("id", userId)
    .single();

  if (!profile?.business_id) {
    return {
      error: "Business workspace not found.",
    };
  }

  const { data: oldPreferences } = await supabase
    .from("dashboard_preferences")
    .select(
      `
      show_inventory_worth,
      show_sales_summary,
      show_purchase_summary,
      show_profit_summary,
      show_low_stock_alerts
    `,
    )
    .eq("business_id", profile.business_id)
    .single();

  const { error } = await supabase
    .from("dashboard_preferences")
    .update(parsed.data)
    .eq("business_id", profile.business_id);

  if (error) {
    return {
      error: error.message,
    };
  }

  await logActivity({
    businessId: profile.business_id,
    actorId: userId,
    actorName: profile.full_name ?? "Unknown user",
    action: "settings.preferences_updated",
    entityType: "settings",
    entityId: profile.business_id,
    entityLabel: "Dashboard preferences",
    summary: "Updated dashboard preferences.",
    metadata: {
      before: oldPreferences,
      after: parsed.data,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/activity");

  return {
    message: "Dashboard preferences updated successfully.",
  };
}
