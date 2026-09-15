"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { isAdminUser } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";

export type AdminActionState = {
  error?: string;
  message?: string;
};

export type AdminBusinessSummary = {
  id: string;
  name: string;
  phone: string | null;
  plan: string;
  hasUnresolvedRequest: boolean;
};

export type AdminUpgradeRequest = {
  id: string;
  requestedPlan: string;
  createdAt: string;
  resolved: boolean;
};

export type AdminBusinessDetail = {
  ownerName: string | null;
  plan: string;
  status: string;
  productLimit: number;
  salesLimitPerMonth: number;
  staffLimit: number;
  storageLimitMb: number;
  trialStartedAt: string | null;
  trialEndsAt: string | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  upgradeRequests: AdminUpgradeRequest[];
};

async function assertAdmin() {
  const { userId } = await requireUser();
  if (!isAdminUser(userId)) {
    throw new Error("Not authorized.");
  }
}

// Runs through the admin client because businesses/subscriptions RLS
// scopes normal authenticated queries to "your own business only" —
// correct everywhere else in the app, wrong here, since this page's
// whole job is seeing across all of them. assertAdmin() is what keeps
// that safe: without it, this would be a real cross-tenant data leak.
export async function adminListBusinessesAction(): Promise<
  AdminBusinessSummary[]
> {
  await assertAdmin();

  const adminSupabase = createAdminClient();

  const { data: businesses } = await adminSupabase
    .from("businesses")
    .select("id, name, phone, plan")
    .order("name", { ascending: true });

  if (!businesses || businesses.length === 0) return [];

  const businessIds = businesses.map((b) => b.id);

  // Latest upgrade-request log per business, to show a lightweight
  // "needs attention" indicator without loading full detail for
  // every card up front — full history only loads when a card is
  // actually opened.
  const { data: logs } = await adminSupabase
    .from("activity_logs")
    .select("business_id, metadata, created_at")
    .eq("action", "subscription.upgrade_requested")
    .in("business_id", businessIds)
    .order("created_at", { ascending: false });

  const latestRequestByBusiness = new Map<string, string>();
  for (const log of logs ?? []) {
    if (!latestRequestByBusiness.has(log.business_id)) {
      const plan = (log.metadata as { plan?: string })?.plan;
      if (plan) latestRequestByBusiness.set(log.business_id, plan);
    }
  }

  return businesses.map((business) => {
    const latestRequestedPlan = latestRequestByBusiness.get(business.id);
    return {
      id: business.id,
      name: business.name,
      phone: business.phone,
      plan: business.plan,
      hasUnresolvedRequest: Boolean(
        latestRequestedPlan && latestRequestedPlan !== business.plan,
      ),
    };
  });
}

// Full subscription fields + complete request history for one
// business — lazy-loaded only when its card is opened, both to match
// "details only show on click" and because it's simply wasted work to
// fetch this for every business when only one gets opened at a time.
export async function adminGetBusinessDetailAction(
  businessId: string,
): Promise<AdminBusinessDetail | { error: string }> {
  await assertAdmin();

  const adminSupabase = createAdminClient();

  const { data: business } = await adminSupabase
    .from("businesses")
    .select("owner_id")
    .eq("id", businessId)
    .single();

  const [{ data: subscription }, { data: profile }, { data: logs }] =
    await Promise.all([
      adminSupabase
        .from("subscriptions")
        .select(
          `
          plan, status, product_limit, sales_limit_per_month,
          staff_limit, storage_limit_mb, trial_started_at, trial_ends_at,
          current_period_start, current_period_end
        `,
        )
        .eq("business_id", businessId)
        .single(),
      business?.owner_id
        ? adminSupabase
            .from("profiles")
            .select("full_name")
            .eq("id", business.owner_id)
            .single()
        : Promise.resolve({ data: null }),
      adminSupabase
        .from("activity_logs")
        .select("id, metadata, created_at")
        .eq("business_id", businessId)
        .eq("action", "subscription.upgrade_requested")
        .order("created_at", { ascending: false }),
    ]);

  if (!subscription) {
    return { error: "No subscription found for this business." };
  }

  return {
    ownerName: profile?.full_name ?? null,
    plan: subscription.plan,
    status: subscription.status,
    productLimit: subscription.product_limit,
    salesLimitPerMonth: subscription.sales_limit_per_month,
    staffLimit: subscription.staff_limit,
    storageLimitMb: subscription.storage_limit_mb,
    trialStartedAt: subscription.trial_started_at,
    trialEndsAt: subscription.trial_ends_at,
    currentPeriodStart: subscription.current_period_start,
    currentPeriodEnd: subscription.current_period_end,
    upgradeRequests: (logs ?? []).map((log) => {
      const plan = (log.metadata as { plan?: string })?.plan ?? "unknown";
      return {
        id: log.id,
        requestedPlan: plan,
        createdAt: log.created_at,
        resolved: plan === subscription.plan,
      };
    }),
  };
}

export async function adminSetPlanAction(
  businessId: string,
  plan: "starter" | "pro" | "business",
): Promise<AdminActionState> {
  await assertAdmin();

  const adminSupabase = createAdminClient();

  const { error } = await adminSupabase.rpc("admin_set_subscription_plan", {
    p_business_id: businessId,
    p_plan: plan,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard", "layout");

  return { message: `Set to ${plan}.` };
}
