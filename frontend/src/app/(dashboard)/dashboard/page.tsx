import { requireUser } from "@/lib/auth";

export default async function DashboardPage() {
  const { supabase, userId } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, business_id")
    .eq("id", userId)
    .single();

  const { data: business } = profile?.business_id
    ? await supabase
        .from("businesses")
        .select("id, name, phone, plan, created_at")
        .eq("id", profile.business_id)
        .single()
    : { data: null };

  const businessId = business?.id;

  const { data: subscription } = businessId
    ? await supabase
        .from("subscriptions")
        .select(
          `
          plan,
          status,
          product_limit,
          sales_limit_per_month,
          staff_limit,
          storage_limit_mb,
          current_period_end
        `,
        )
        .eq("business_id", businessId)
        .single()
    : { data: null };

  const { data: preferences } = businessId
    ? await supabase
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
        .single()
    : { data: null };

  return (
    <section className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-6">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
          Workspace Ready
        </p>

        <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
          Welcome, {profile?.full_name ?? "Tijari User"}.
        </h1>

        <p className="mt-3 max-w-2xl leading-7 text-slate-300">
          Your Tijari business workspace has been created. Next, we will build
          inventory management so you can start adding products.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5">
          <p className="text-sm text-slate-400">Business</p>
          <p className="mt-2 text-2xl font-black">
            {business?.name ?? "Not found"}
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5">
          <p className="text-sm text-slate-400">Phone</p>
          <p className="mt-2 text-2xl font-black">
            {profile?.phone ?? business?.phone ?? "Not added"}
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5">
          <p className="text-sm text-slate-400">Current Plan</p>
          <p className="mt-2 text-2xl font-black uppercase">
            {subscription?.plan ?? business?.plan ?? "free"}
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5">
          <p className="text-sm text-slate-400">Subscription Status</p>
          <p className="mt-2 text-2xl font-black capitalize">
            {subscription?.status ?? "active"}
          </p>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-6">
        <h2 className="text-xl font-black">Free Plan Limits</h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-[#020617]/70 p-4">
            <p className="text-sm text-slate-400">Products</p>
            <p className="mt-2 text-2xl font-black">
              {subscription?.product_limit ?? 25}
            </p>
          </div>

          <div className="rounded-2xl bg-[#020617]/70 p-4">
            <p className="text-sm text-slate-400">Monthly Sales</p>
            <p className="mt-2 text-2xl font-black">
              {subscription?.sales_limit_per_month ?? 50}
            </p>
          </div>

          <div className="rounded-2xl bg-[#020617]/70 p-4">
            <p className="text-sm text-slate-400">Staff</p>
            <p className="mt-2 text-2xl font-black">
              {subscription?.staff_limit ?? 1}
            </p>
          </div>

          <div className="rounded-2xl bg-[#020617]/70 p-4">
            <p className="text-sm text-slate-400">Storage</p>
            <p className="mt-2 text-2xl font-black">
              {subscription?.storage_limit_mb ?? 0}MB
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-6">
        <h2 className="text-xl font-black">Dashboard Preferences</h2>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[
            ["Inventory Worth", preferences?.show_inventory_worth],
            ["Sales Summary", preferences?.show_sales_summary],
            ["Purchase Summary", preferences?.show_purchase_summary],
            ["Profit Summary", preferences?.show_profit_summary],
            ["Low Stock Alerts", preferences?.show_low_stock_alerts],
          ].map(([label, enabled]) => (
            <div
              key={label as string}
              className="flex items-center justify-between rounded-2xl bg-[#020617]/70 p-4"
            >
              <span className="font-semibold text-slate-200">
                {label as string}
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-black ${
                  enabled
                    ? "bg-emerald-400/10 text-emerald-300"
                    : "bg-slate-400/10 text-slate-300"
                }`}
              >
                {enabled ? "Enabled" : "Disabled"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
