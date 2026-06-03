import { createAdminClient } from "@/lib/supabase/admin";

type EnsureBusinessOnboardingParams = {
  userId: string;
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
};

function getTrialDates() {
  const trialStartedAt = new Date();
  const trialEndsAt = new Date();

  trialEndsAt.setDate(trialEndsAt.getDate() + 14);

  return {
    trialStartedAt: trialStartedAt.toISOString(),
    trialEndsAt: trialEndsAt.toISOString(),
  };
}

export async function ensureBusinessOnboarding({
  userId,
  fullName,
  businessName,
  email,
  phone,
}: EnsureBusinessOnboardingParams) {
  const adminSupabase = createAdminClient();

  const normalizedEmail = email.toLowerCase();

  const { data: existingProfile, error: profileLookupError } =
    await adminSupabase
      .from("profiles")
      .select("id, business_id")
      .eq("id", userId)
      .maybeSingle();

  if (profileLookupError) {
    throw new Error(`Profile lookup failed: ${profileLookupError.message}`);
  }

  let businessId = existingProfile?.business_id as string | undefined;

  if (!businessId) {
    const { data: existingBusiness, error: businessLookupError } =
      await adminSupabase
        .from("businesses")
        .select("id")
        .eq("owner_id", userId)
        .maybeSingle();

    if (businessLookupError) {
      throw new Error(`Business lookup failed: ${businessLookupError.message}`);
    }

    businessId = existingBusiness?.id;
  }

  if (!businessId) {
    const { data: newBusiness, error: businessCreateError } =
      await adminSupabase
        .from("businesses")
        .insert({
          owner_id: userId,
          name: businessName,
          phone,
          plan: "starter",
        })
        .select("id")
        .single();

    if (businessCreateError || !newBusiness) {
      throw new Error(
        `Business creation failed: ${
          businessCreateError?.message ?? "No business returned"
        }`,
      );
    }

    businessId = newBusiness.id;
  } else {
    const { error: businessUpdateError } = await adminSupabase
      .from("businesses")
      .update({
        name: businessName,
        phone,
        plan: "starter",
      })
      .eq("id", businessId);

    if (businessUpdateError) {
      throw new Error(`Business update failed: ${businessUpdateError.message}`);
    }
  }

  const { error: profileUpsertError } = await adminSupabase
    .from("profiles")
    .upsert(
      {
        id: userId,
        business_id: businessId,
        full_name: fullName,
        email: normalizedEmail,
        phone,
        role: "owner",
      },
      {
        onConflict: "id",
      },
    );

  if (profileUpsertError) {
    throw new Error(`Profile setup failed: ${profileUpsertError.message}`);
  }

  const { data: existingSubscription } = await adminSupabase
    .from("subscriptions")
    .select("id")
    .eq("business_id", businessId)
    .maybeSingle();

  if (!existingSubscription) {
    const { trialStartedAt, trialEndsAt } = getTrialDates();

    const { error: subscriptionInsertError } = await adminSupabase
      .from("subscriptions")
      .insert({
        business_id: businessId,
        plan: "starter",
        status: "trialing",
        product_limit: 25,
        sales_limit_per_month: 50,
        staff_limit: 1,
        storage_limit_mb: 0,
        trial_started_at: trialStartedAt,
        trial_ends_at: trialEndsAt,
        current_period_start: trialStartedAt,
        current_period_end: trialEndsAt,
      });

    if (subscriptionInsertError) {
      throw new Error(
        `Subscription setup failed: ${subscriptionInsertError.message}`,
      );
    }
  }

  const { error: preferencesUpsertError } = await adminSupabase
    .from("dashboard_preferences")
    .upsert(
      {
        business_id: businessId,
        show_inventory_worth: true,
        show_sales_summary: true,
        show_purchase_summary: true,
        show_profit_summary: true,
        show_low_stock_alerts: true,
      },
      {
        onConflict: "business_id",
      },
    );

  if (preferencesUpsertError) {
    throw new Error(
      `Dashboard preferences setup failed: ${preferencesUpsertError.message}`,
    );
  }
}
