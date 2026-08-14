import Link from "next/link";
import {
  getPlanDisplayName,
  PLAN_DESCRIPTIONS,
  PLAN_LABELS,
  PLAN_PRICES,
  PLAN_LIMITS,
  type InternalPlan,
} from "@/lib/subscription/plans";
import { RequestUpgradeButton } from "./RequestUpgradeButton";
import type {
  BusinessSubscription,
  SubscriptionUsage,
} from "@/types/subscription.types";

type SubscriptionOverviewProps = {
  subscription: BusinessSubscription;
  usage: SubscriptionUsage;
};

const planCards: {
  key: InternalPlan;
  name: string;
  price: string;
  description: string;
  features: string[];
}[] = [
  {
    key: "starter",
    name: PLAN_LABELS.starter,
    price: PLAN_PRICES.starter,
    description: PLAN_DESCRIPTIONS.starter,
    features: [
      PLAN_LIMITS.starter.products,
      PLAN_LIMITS.starter.sales,
      PLAN_LIMITS.starter.staff,
      "Inventory management",
      "Sales and receipts",
      "Activity log",
      "14-day free trial",
    ],
  },
  {
    key: "pro",
    name: PLAN_LABELS.pro,
    price: PLAN_PRICES.pro,
    description: PLAN_DESCRIPTIONS.pro,
    features: [
      PLAN_LIMITS.pro.products,
      PLAN_LIMITS.pro.sales,
      PLAN_LIMITS.pro.staff,
      "Full dashboard analytics",
      "Receipts and invoices",
      "Activity log",
      "CSV import/export later",
    ],
  },
  {
    key: "business",
    name: PLAN_LABELS.business,
    price: PLAN_PRICES.business,
    description: PLAN_DESCRIPTIONS.business,
    features: [
      PLAN_LIMITS.business.products,
      PLAN_LIMITS.business.sales,
      PLAN_LIMITS.business.staff,
      "Advanced activity logs",
      "Priority support",
      "Staff roles later",
    ],
  },
];

function usagePercent(used: number, limit: number) {
  if (!limit || limit <= 0) return 0;
  return Math.min((used / limit) * 100, 100);
}

function formatDate(value?: string | null) {
  if (!value) return "Not set";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export function SubscriptionOverview({
  subscription,
  usage,
}: SubscriptionOverviewProps) {
  const productPercent = usagePercent(usage.productsUsed, usage.productLimit);

  const salesPercent = usagePercent(
    usage.salesUsedThisMonth,
    usage.salesLimitPerMonth,
  );

  return (
    <section className="space-y-5">
      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 sm:p-6">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
          Subscription
        </p>

        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Plan & Usage
            </h1>
            <p className="mt-3 max-w-2xl leading-7 text-slate-300">
              Track your current Tijari plan, usage limits, and upgrade options.
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-5 py-4">
            <p className="text-xs text-emerald-200">Current Plan</p>
            <p className="mt-1 text-2xl font-black uppercase text-emerald-300">
              {getPlanDisplayName(subscription.plan)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_0.8fr]">
        <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5">
          <h2 className="text-xl font-black text-white">Current Usage</h2>
          <p className="mt-1 text-sm text-slate-400">
            Your subscription status is{" "}
            <span className="font-bold text-[#10B981]">
              {subscription.status}
            </span>
            .
          </p>

          <div className="mt-6 space-y-6">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-slate-300">Products</span>
                <span className="font-bold text-white">
                  {usage.productsUsed} / {usage.productLimit}
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-[#020617]">
                <div
                  className="h-full rounded-full bg-[#10B981] transition-all duration-700"
                  style={{ width: `${productPercent}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-slate-300">Sales this month</span>
                <span className="font-bold text-white">
                  {usage.salesUsedThisMonth} / {usage.salesLimitPerMonth}
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-[#020617]">
                <div
                  className="h-full rounded-full bg-[#3B82F6] transition-all duration-700"
                  style={{ width: `${salesPercent}%` }}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#020617]/70 p-4">
                <p className="text-sm text-slate-400">Staff Limit</p>
                <p className="mt-2 text-2xl font-black text-white">
                  {usage.staffLimit}
                </p>
              </div>

              <div className="rounded-2xl bg-[#020617]/70 p-4">
                <p className="text-sm text-slate-400">Storage Limit</p>
                <p className="mt-2 text-2xl font-black text-white">
                  {usage.storageLimitMb}MB
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#020617]/70 p-4">
              <p className="text-sm text-slate-400">Billing Period Ends</p>
              <p className="mt-2 font-bold text-white">
                {formatDate(subscription.current_period_end)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5">
          <h2 className="text-xl font-black text-white">Upgrade for V1</h2>
          <p className="mt-2 leading-7 text-slate-300">
            Online payment automation will come later. For now, plan upgrades
            can be activated manually after payment confirmation.
          </p>

          <div className="mt-5 rounded-2xl border border-amber-400/20 bg-amber-400/10 p-4">
            <p className="font-bold text-amber-300">Manual activation</p>
            <p className="mt-2 text-sm leading-6 text-amber-100">
              New users receive a 14-day Starter trial. Paid activation can be
              handled manually for now, then automated later with Paystack.
            </p>
          </div>

          <RequestUpgradeButton currentPlan={subscription.plan} />

          <Link
            href="/contact"
            className="mt-3 inline-flex w-full justify-center text-xs font-bold text-slate-500 transition hover:text-white"
          >
            Have questions first? Contact us
          </Link>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {planCards.map((plan) => {
          const isCurrent =
            plan.key.toLowerCase() === subscription.plan.toLowerCase();

          return (
            <article
              key={plan.name}
              className={`rounded-3xl border p-5 ${
                isCurrent
                  ? "border-[#10B981]/40 bg-[#10B981]/10"
                  : "border-white/10 bg-[#1E293B]/70"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl font-black text-white">{plan.name}</h3>
                  <p className="mt-1 text-2xl font-black text-[#10B981]">
                    {plan.price}
                  </p>
                </div>

                {isCurrent && (
                  <span className="rounded-full bg-[#10B981] px-3 py-1 text-xs font-black text-[#020617]">
                    Current
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-300">
                {plan.description}
              </p>

              <ul className="mt-5 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="text-sm text-slate-300">
                    ✓ {feature}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
}
