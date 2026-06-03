import "server-only";

import { createClient } from "@/lib/supabase/server";

type SubscriptionLike = {
  status: string;
  trial_ends_at?: string | null;
  current_period_end?: string | null;
};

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

function isTrialExpired(subscription: SubscriptionLike) {
  if (subscription.status !== "trialing") return false;

  const trialEnd =
    subscription.trial_ends_at ?? subscription.current_period_end;

  if (!trialEnd) return true;

  return new Date(trialEnd).getTime() <= Date.now();
}

function assertSubscriptionUsable(subscription: SubscriptionLike) {
  if (subscription.status === "active") {
    return;
  }

  if (subscription.status === "trialing") {
    if (isTrialExpired(subscription)) {
      throw new Error(
        "Your 14-day trial has expired. Upgrade your plan to continue.",
      );
    }

    return;
  }

  throw new Error(
    "Your subscription is not active. Please renew or upgrade your plan.",
  );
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
      trial_started_at,
      trial_ends_at,
      current_period_start,
      current_period_end
    `,
    )
    .eq("business_id", businessId)
    .single();

  if (error || !subscription) {
    throw new Error("Subscription not found.");
  }

  assertSubscriptionUsable(subscription);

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
    subscription,
    salesUsedThisMonth,
    salesLimit,
    userId,
    actorName,
  };
}
