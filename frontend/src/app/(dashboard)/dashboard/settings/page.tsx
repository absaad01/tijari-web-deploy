import { requireUser } from "@/lib/auth";
import { getStartOfCurrentMonthIso } from "@/services/subscription.service";
import { SubscriptionOverview } from "@/features/subscription/components/SubscriptionOverview";
import type {
  BusinessSubscription,
  SubscriptionUsage,
} from "@/types/subscription.types";

export default async function SettingsPage() {
  const { supabase, userId } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("business_id")
    .eq("id", userId)
    .single();

  const businessId = profile?.business_id;

  const { data: subscription } = businessId
    ? await supabase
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
        .single()
    : { data: null };

  const { count: productsUsed } = businessId
    ? await supabase
        .from("products")
        .select("id", {
          count: "exact",
          head: true,
        })
        .eq("business_id", businessId)
        .eq("is_deleted", false)
    : { count: 0 };

  const { count: salesUsedThisMonth } = businessId
    ? await supabase
        .from("sales")
        .select("id", {
          count: "exact",
          head: true,
        })
        .eq("business_id", businessId)
        .eq("is_deleted", false)
        .gte("created_at", getStartOfCurrentMonthIso())
    : { count: 0 };

  if (!subscription) {
    return (
      <section className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-6">
        <h1 className="text-3xl font-black">Settings</h1>
        <p className="mt-3 text-slate-300">Subscription not found.</p>
      </section>
    );
  }

  const usage: SubscriptionUsage = {
    productsUsed: productsUsed ?? 0,
    productLimit: subscription.product_limit ?? 25,
    salesUsedThisMonth: salesUsedThisMonth ?? 0,
    salesLimitPerMonth: subscription.sales_limit_per_month ?? 50,
    staffLimit: subscription.staff_limit ?? 1,
    storageLimitMb: subscription.storage_limit_mb ?? 0,
  };

  return (
    <SubscriptionOverview
      subscription={subscription as BusinessSubscription}
      usage={usage}
    />
  );
}
