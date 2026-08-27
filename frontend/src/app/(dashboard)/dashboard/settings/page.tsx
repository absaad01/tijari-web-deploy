import { requireUser } from "@/lib/auth";
import { getStartOfCurrentMonthIso } from "@/services/subscription.service";
import { SubscriptionOverview } from "@/features/subscription/components/SubscriptionOverview";
import { BusinessProfileForm } from "@/features/settings/components/BusinessProfileForm";
import { LogoUploadForm } from "@/features/settings/components/LogoUploadForm";
import { DashboardPreferencesForm } from "@/features/settings/components/DashboardPreferencesForm";
import type {
  BusinessSubscription,
  SubscriptionUsage,
} from "@/types/subscription.types";

export default async function SettingsPage() {
  const { supabase, userId } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, phone, business_id")
    .eq("id", userId)
    .single();

  const businessId = profile?.business_id;

  // Same fix as the dashboard and layout pages: these five queries are
  // independent, so run them together instead of one after another.
  const [
    { data: business },
    { data: preferences },
    { data: subscription },
    { count: productsUsed },
    { count: salesUsedThisMonth },
  ] = businessId
    ? await Promise.all([
        supabase
          .from("businesses")
          .select("id, name, phone, address, plan, logo_url")
          .eq("id", businessId)
          .single(),
        supabase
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
          .eq("business_id", businessId)
          .single(),
        supabase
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
          .single(),
        supabase
          .from("products")
          .select("id", { count: "exact", head: true })
          .eq("business_id", businessId)
          .eq("is_deleted", false),
        supabase
          .from("sales")
          .select("id", { count: "exact", head: true })
          .eq("business_id", businessId)
          .eq("is_deleted", false)
          .gte("created_at", getStartOfCurrentMonthIso()),
      ])
    : [
        { data: null },
        { data: null },
        { data: null },
        { count: 0 },
        { count: 0 },
      ];

  if (!profile || !business || !preferences || !subscription) {
    return (
      <section className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-6">
        <h1 className="text-3xl font-black">Settings</h1>
        <p className="mt-3 text-slate-300">
          Business settings could not be loaded.
        </p>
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
    <section className="space-y-5">
      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 sm:p-6">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
          Settings
        </p>

        <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
          Workspace Settings
        </h1>

        <p className="mt-3 max-w-2xl leading-7 text-slate-300">
          Manage business details, dashboard preferences, and subscription
          usage.
        </p>
      </div>

      <LogoUploadForm currentLogoUrl={business.logo_url ?? null} />

      <BusinessProfileForm
        profile={{
          full_name: profile.full_name,
          phone: profile.phone,
        }}
        business={{
          name: business.name,
          phone: business.phone,
          address: business.address,
        }}
      />

      <DashboardPreferencesForm
        preferences={{
          show_inventory_worth: preferences.show_inventory_worth,
          show_sales_summary: preferences.show_sales_summary,
          show_purchase_summary: preferences.show_purchase_summary,
          show_profit_summary: preferences.show_profit_summary,
          show_low_stock_alerts: preferences.show_low_stock_alerts,
        }}
      />

      <SubscriptionOverview
        subscription={subscription as BusinessSubscription}
        usage={usage}
      />
    </section>
  );
}
