import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function getCurrentBusinessContext() {
  const supabase = await createClient();

  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  if (claimsError || !claimsData?.claims?.sub) {
    throw new Error("You must be logged in.");
  }

  const userId = claimsData.claims.sub;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("business_id, full_name")
    .eq("id", userId)
    .single();

  if (profileError || !profile?.business_id) {
    throw new Error("Business workspace not found.");
  }

  return {
    supabase,
    userId,
    businessId: profile.business_id as string,
    actorName: profile.full_name ?? "Unknown user",
  };
}

export function getStartOfCurrentMonthIso() {
  const date = new Date();
  date.setDate(1);
  date.setHours(0, 0, 0, 0);
  return date.toISOString();
}

export async function getSubscriptionOrThrow(
  supabase: Awaited<ReturnType<typeof createClient>>,
  businessId: string,
) {
  const { data: subscription, error } = await supabase
    .from("subscriptions")
    .select(
      `
      id,
      business_id,
      plan,
      status,
      product_limit,
      sales_limit_per_month,
      staff_limit,
      storage_limit_mb,
      current_period_start,
      current_period_end
    `,
    )
    .eq("business_id", businessId)
    .single();

  if (error || !subscription) {
    throw new Error("Subscription not found.");
  }

  if (subscription.status !== "active") {
    throw new Error("Subscription is not active.");
  }

  return subscription;
}

export async function enforceProductLimit() {
  const { supabase, businessId, userId, actorName } =
    await getCurrentBusinessContext();

  const subscription = await getSubscriptionOrThrow(supabase, businessId);

  const { count, error } = await supabase
    .from("products")
    .select("id", {
      count: "exact",
      head: true,
    })
    .eq("business_id", businessId)
    .eq("is_deleted", false);

  if (error) {
    throw new Error(error.message);
  }

  const productsUsed = count ?? 0;
  const productLimit = subscription.product_limit ?? 25;

  if (productsUsed >= productLimit) {
    throw new Error(
      `You have reached your product limit of ${productLimit}. Upgrade your plan to add more products.`,
    );
  }

  return {
    supabase,
    businessId,
    subscription,
    productsUsed,
    productLimit,
    userId,
    actorName,
  };
}

export async function enforceMonthlySalesLimit() {
  const { supabase, businessId, userId, actorName } =
    await getCurrentBusinessContext();

  const subscription = await getSubscriptionOrThrow(supabase, businessId);

  const { count, error } = await supabase
    .from("sales")
    .select("id", {
      count: "exact",
      head: true,
    })
    .eq("business_id", businessId)
    .eq("is_deleted", false)
    .gte("created_at", getStartOfCurrentMonthIso());

  if (error) {
    throw new Error(error.message);
  }

  const salesUsedThisMonth = count ?? 0;
  const salesLimit = subscription.sales_limit_per_month ?? 50;

  if (salesUsedThisMonth >= salesLimit) {
    throw new Error(
      `You have reached your monthly sales limit of ${salesLimit}. Upgrade your plan to record more sales.`,
    );
  }

  return {
    supabase,
    businessId,
    userId,
    actorName,
    subscription,
    salesUsedThisMonth,
    salesLimit,
  };
}
