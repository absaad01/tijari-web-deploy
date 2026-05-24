"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CreditCard,
  Package,
  ReceiptText,
  TrendingUp,
  WalletCards,
} from "lucide-react";
import { CountUpNumber } from "./CountUpNumber";
import type {
  DashboardLowStockProduct,
  DashboardMetrics,
  DashboardPeriod,
  DashboardPlanUsage,
  DashboardPreferences,
  DashboardRecentPurchase,
  DashboardRecentSale,
  DashboardTrendPoint,
} from "@/types/dashboard.types";

type DashboardOverviewProps = {
  businessName: string;
  inventoryWorth: number;
  metrics: DashboardMetrics;
  lowStockProducts: DashboardLowStockProduct[];
  recentSales: DashboardRecentSale[];
  recentPurchases: DashboardRecentPurchase[];
  trend: DashboardTrendPoint[];
  preferences: DashboardPreferences;
  planUsage: DashboardPlanUsage;
};

const periods: { label: string; value: DashboardPeriod }[] = [
  { label: "Today", value: "today" },
  { label: "Week", value: "week" },
  { label: "Month", value: "month" },
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function usagePercent(used: number, limit: number) {
  if (!limit || limit <= 0) return 0;
  return Math.min((used / limit) * 100, 100);
}

type StatCardProps = {
  title: string;
  value: number;
  currency?: boolean;
  icon: React.ElementType;
  accent?: "green" | "blue" | "amber" | "red";
  subtitle?: string;
};

function StatCard({
  title,
  value,
  currency,
  icon: Icon,
  accent = "green",
  subtitle,
}: StatCardProps) {
  const accentClass = {
    green: "bg-emerald-400/10 text-emerald-300 border-emerald-400/20",
    blue: "bg-blue-400/10 text-blue-300 border-blue-400/20",
    amber: "bg-amber-400/10 text-amber-300 border-amber-400/20",
    red: "bg-red-400/10 text-red-300 border-red-400/20",
  }[accent];

  return (
    <article className="group rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#10B981]/40 hover:shadow-xl hover:shadow-emerald-500/10">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-slate-400">{title}</p>
          <h3 className="mt-3 wrap-break-word text-2xl font-black text-white sm:text-3xl">
            <CountUpNumber value={value} currency={currency} />
          </h3>
          {subtitle && (
            <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${accentClass}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </article>
  );
}

export function DashboardOverview({
  businessName,
  inventoryWorth,
  metrics,
  lowStockProducts,
  recentSales,
  recentPurchases,
  trend,
  preferences,
  planUsage,
}: DashboardOverviewProps) {
  const [activePeriod, setActivePeriod] = useState<DashboardPeriod>("today");
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  const activeMetrics = metrics[activePeriod];

  const maxTrendRevenue = useMemo(() => {
    return Math.max(...trend.map((point) => point.revenue), 1);
  }, [trend]);

  const productUsagePercent = usagePercent(
    planUsage.productsUsed,
    planUsage.productLimit,
  );

  const salesUsagePercent = usagePercent(
    planUsage.salesThisMonth,
    planUsage.salesLimit,
  );

  return (
    <section className="space-y-5">
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 sm:p-6">
        <div className="absolute pointer-events-none" />

        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
          Dashboard
        </p>

        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
              Business Overview
            </h1>
            <p className="mt-3 max-w-2xl leading-7 text-slate-300">
              Track sales, profit, stock value, purchases, and low-stock alerts
              for {businessName}.
            </p>
          </div>

          <div className="grid grid-cols-3 rounded-2xl border border-white/10 bg-[#020617] p-1">
            {periods.map((period) => (
              <button
                key={period.value}
                type="button"
                onClick={() => setActivePeriod(period.value)}
                className={`rounded-xl px-3 py-3 text-center text-xs font-black transition-all duration-300 sm:px-5 ${
                  activePeriod === period.value
                    ? "bg-[#10B981] text-[#020617] shadow-lg shadow-emerald-500/20"
                    : "text-slate-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                {period.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {preferences.show_sales_summary && (
          <StatCard
            title="Revenue"
            value={activeMetrics.revenue}
            currency
            icon={TrendingUp}
            accent="green"
            subtitle={`${activeMetrics.salesCount} sale(s)`}
          />
        )}

        {preferences.show_profit_summary && (
          <StatCard
            title="Profit"
            value={activeMetrics.profit}
            currency
            icon={WalletCards}
            accent="blue"
            subtitle={`${activePeriod} profit estimate`}
          />
        )}

        {preferences.show_purchase_summary && (
          <StatCard
            title="Purchases"
            value={activeMetrics.purchasesCost}
            currency
            icon={CreditCard}
            accent="amber"
            subtitle={`${activeMetrics.purchaseCount} stock-in record(s)`}
          />
        )}

        {preferences.show_inventory_worth && (
          <StatCard
            title="Inventory Worth"
            value={inventoryWorth}
            currency
            icon={Boxes}
            accent="green"
            subtitle={`${planUsage.productsUsed} active product(s)`}
          />
        )}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.9fr]">
        <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-black text-white">Sales Trend</h2>
              <p className="mt-1 text-sm text-slate-400">
                Revenue movement over the last 7 days.
              </p>
            </div>

            <span className="inline-flex w-fit rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1 text-xs font-black text-blue-300">
              Live
            </span>
          </div>

          <div
            className="flex h-56 items-end gap-2 sm:gap-3"
            onMouseLeave={() => setHoveredBar(null)}
          >
            {trend.map((point, index) => {
              const height = Math.max(
                (point.revenue / maxTrendRevenue) * 100,
                5,
              );
              const isHovered = hoveredBar === index;
              const isDimmed = hoveredBar !== null && hoveredBar !== index;

              return (
                <div
                  key={`${point.label}-${index}`}
                  className="relative flex h-full min-w-0 flex-1 items-end"
                  onMouseEnter={() => setHoveredBar(index)}
                >
                  {isHovered && (
                    <div className="absolute -top-12 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl border border-white/10 bg-[#020617] px-3 py-2 text-xs font-bold text-white shadow-xl">
                      {formatCurrency(point.revenue)}
                    </div>
                  )}

                  <div
                    className={`w-full rounded-t-2xl bg-linear-to-t from-[#3B82F6] to-[#10B981] transition-all duration-300 ${
                      isHovered
                        ? "scale-x-110 shadow-lg shadow-emerald-500/30"
                        : ""
                    } ${isDimmed ? "opacity-30" : "opacity-90"}`}
                    style={{ height: `${height}%` }}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-4 grid grid-cols-7 gap-2 text-center text-[10px] font-bold text-slate-500 sm:text-xs">
            {trend.map((point, index) => (
              <span key={`${point.label}-${index}`}>{point.label}</span>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5">
          <h2 className="text-xl font-black text-white">Plan Usage</h2>
          <p className="mt-1 text-sm text-slate-400">
            Track your current plan limits.
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-slate-300">Products</span>
                <span className="font-bold text-white">
                  {planUsage.productsUsed} / {planUsage.productLimit}
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-[#020617]">
                <div
                  className="h-full rounded-full bg-[#10B981] transition-all duration-700"
                  style={{ width: `${productUsagePercent}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-slate-300">Monthly Sales</span>
                <span className="font-bold text-white">
                  {planUsage.salesThisMonth} / {planUsage.salesLimit}
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-[#020617]">
                <div
                  className="h-full rounded-full bg-[#3B82F6] transition-all duration-700"
                  style={{ width: `${salesUsagePercent}%` }}
                />
              </div>
            </div>
          </div>

          <Link
            href="/dashboard/settings"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-black text-slate-200 transition hover:bg-white/10"
          >
            Manage Plan <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      <div className="grid min-w-0 gap-5 xl:grid-cols-3">
        {preferences.show_low_stock_alerts && (
          <div className="min-w-0 overflow-hidden rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-white">Low Stock</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Products that need attention.
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-400/20 bg-amber-400/10 text-amber-300">
                <AlertTriangle size={21} />
              </div>
            </div>
            {lowStockProducts.length === 0 ? (
              <p className="rounded-2xl bg-[#020617]/70 p-4 text-sm text-slate-400">
                No low-stock products right now.
              </p>
            ) : (
              <div className="space-y-3">
                {lowStockProducts.map((product) => (
                  <Link
                    key={product.id}
                    href={`/dashboard/inventory/${product.id}/edit`}
                    className="block min-w-0 max-w-full overflow-hidden rounded-2xl border border-white/10 bg-[#020617]/60 p-4 transition hover:border-amber-400/30 hover:bg-[#020617]"
                  >
                    <div className="flex min-w-0 items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-bold text-white">
                          {product.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {product.sku ?? "No SKU"}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-amber-400/10 px-3 py-1 text-xs font-black text-amber-300">
                        {product.quantity} left
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="min-w-0 overflow-hidden rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-white">Recent Sales</h2>
              <p className="mt-1 text-sm text-slate-400">
                Latest active sales.
              </p>
            </div>

            <ReceiptText className="text-[#10B981]" size={22} />
          </div>
          {recentSales.length === 0 ? (
            <p className="rounded-2xl bg-[#020617]/70 p-4 text-sm text-slate-400">
              No sales yet.
            </p>
          ) : (
            <div className="space-y-3">
              {recentSales.map((sale) => (
                <Link
                  key={sale.id}
                  href={`/dashboard/sales/${sale.id}/receipt`}
                  className="block min-w-0 max-w-full overflow-hidden rounded-2xl border border-white/10 bg-[#020617]/60 p-4 transition hover:border-[#10B981]/30 hover:bg-[#020617]"
                >
                  <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:justify-between">
                    <div>
                      <p className="font-bold text-white">{sale.sale_number}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatDate(sale.created_at)}
                      </p>
                    </div>
                    <p className="wrap-break-word font-black text-[#10B981] sm:text-right">
                      {formatCurrency(sale.total_amount)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0 overflow-hidden rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-white">Recent Stock-In</h2>
              <p className="mt-1 text-sm text-slate-400">
                Latest inventory additions.
              </p>
            </div>

            <Package className="text-[#3B82F6]" size={22} />
          </div>
          {recentPurchases.length === 0 ? (
            <p className="rounded-2xl bg-[#020617]/70 p-4 text-sm text-slate-400">
              No stock-in records yet.
            </p>
          ) : (
            <div className="space-y-3">
              {recentPurchases.map((purchase) => (
                <Link
                  key={purchase.id}
                  href="/dashboard/purchases"
                  className="block min-w-0 max-w-full overflow-hidden rounded-2xl border border-white/10 bg-[#020617]/60 p-4 transition hover:border-[#10B981]/30 hover:bg-[#020617]"
                >
                  <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:justify-between">
                    {" "}
                    <div className="min-w-0">
                      <p className="truncate font-bold text-white">
                        {purchase.product_name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        +{purchase.quantity} units
                      </p>
                    </div>
                    <p className="wrap-break-word font-black text-[#3B82F6] sm:text-right">
                      {formatCurrency(purchase.total_cost)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
