"use client";

import { useState } from "react";

type Range = "today" | "week" | "month";

const dashboardData = {
  today: {
    revenue: "₦47,200",
    profit: "₦11,800",
    inventoryWorth: "₦3.4M",
    lowStock: "6 items",
    label: "Today",
    bars: [35, 50, 42, 76, 60, 92],
    sales: [
      ["USB-C Cable", "₦8,000"],
      ["Samsung Case", "₦12,500"],
      ["Earbuds", "₦18,500"],
    ],
  },
  week: {
    revenue: "₦184,500",
    profit: "₦42,800",
    inventoryWorth: "₦3.4M",
    lowStock: "6 items",
    label: "This week",
    bars: [40, 55, 38, 70, 62, 85, 75],
    sales: [
      ["USB-C Cable", "₦8,000"],
      ["Samsung Case", "₦12,500"],
      ["Power Bank", "₦28,000"],
      ["Earbuds", "₦18,500"],
    ],
  },
  month: {
    revenue: "₦821,000",
    profit: "₦188,400",
    inventoryWorth: "₦3.4M",
    lowStock: "6 items",
    label: "This month",
    bars: [40, 55, 38, 70, 62, 85, 75, 90, 68, 95, 82, 100],
    sales: [
      ["USB-C Cable", "₦8,000"],
      ["Samsung Case", "₦12,500"],
      ["Power Bank", "₦28,000"],
      ["Earbuds", "₦18,500"],
    ],
  },
};

export function ProductPreview() {
  const [activeRange, setActiveRange] = useState<Range>("month");
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  const data = dashboardData[activeRange];

  return (
    <section className="overflow-hidden bg-[#F8FAFC] px-4 py-24 text-[#0F172A] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#3B82F6]">
            Product Preview
          </p>

          <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
            Your business performance, visible at a glance.
          </h2>

          <p className="mt-5 text-lg leading-8 text-slate-600">
            Tijari’s dashboard helps you see what matters most: inventory value,
            sales, revenue, profit, purchases, and low-stock products.
          </p>
        </div>

        <div className="relative mt-14 w-full max-w-full overflow-hidden rounded-4xl border border-slate-200 bg-[#020617] p-2 shadow-2xl sm:p-4">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,#10B98122,transparent_35%),radial-gradient(circle_at_bottom_right,#3B82F622,transparent_30%)]" />

          <div className="relative w-full max-w-full rounded-3xl border border-white/10 bg-[#1E293B]/95 p-4 backdrop-blur sm:p-5">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#10B981]" />
                  </span>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#10B981]">
                    Live Dashboard
                  </p>
                </div>

                <h3 className="text-2xl font-black text-white">
                  Business Overview
                </h3>
              </div>

              <div className="grid grid-cols-3 rounded-xl border border-white/10 bg-[#020617] p-1">
                {[
                  { label: "Today", value: "today" },
                  { label: "Week", value: "week" },
                  { label: "Month", value: "month" },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setActiveRange(item.value as Range)}
                    className={`rounded-lg px-3 py-2 text-xs font-bold transition-all duration-300 sm:px-4 sm:text-sm ${
                      activeRange === item.value
                        ? "bg-[#10B981] text-[#020617] shadow-lg shadow-emerald-500/20"
                        : "text-slate-400 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Revenue", data.revenue],
                ["Profit", data.profit],
                ["Inventory Worth", data.inventoryWorth],
                ["Low Stock", data.lowStock],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="group min-w-0 rounded-2xl border border-white/10 bg-[#020617]/60 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#10B981]/40 hover:bg-[#020617]/80 hover:shadow-xl hover:shadow-emerald-500/10 sm:p-5"
                >
                  <p className="truncate text-sm text-slate-400 transition group-hover:text-slate-300">
                    {label}
                  </p>
                  <p className="mt-3 wrap-break-word text-2xl font-black text-white transition group-hover:text-[#10B981]">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
              <div className="min-w-0 rounded-2xl border border-white/10 bg-[#020617]/60 p-4 transition-all duration-300 hover:border-[#3B82F6]/40 hover:shadow-xl hover:shadow-blue-500/10 sm:p-5">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <p className="font-bold text-white">Sales Trend</p>
                  <p className="text-sm text-slate-400">{data.label}</p>
                </div>

                <div
                  className="flex h-44 w-full items-end gap-1.5 sm:h-52 sm:gap-3"
                  onMouseLeave={() => setHoveredBar(null)}
                >
                  {data.bars.map((height, index) => {
                    const isHovered = hoveredBar === index;
                    const isDimmed =
                      hoveredBar !== null && hoveredBar !== index;

                    return (
                      <div
                        key={`${activeRange}-${index}`}
                        className="relative flex h-full min-w-0 flex-1 items-end"
                        onMouseEnter={() => setHoveredBar(index)}
                      >
                        {isHovered && (
                          <div className="absolute -top-9 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-[#1E293B] px-2 py-1 text-xs font-bold text-white shadow-lg">
                            {height}% trend
                          </div>
                        )}

                        <div
                          className={`w-full rounded-t-xl bg-linear-to-t from-[#3B82F6] to-[#10B981] transition-all duration-300 ease-out ${
                            isHovered
                              ? "scale-x-110 shadow-lg shadow-emerald-500/30"
                              : ""
                          } ${isDimmed ? "opacity-30" : "opacity-90"}`}
                          style={{
                            height: `${height}%`,
                            minHeight: "12px",
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-white/10 bg-[#020617]/60 p-4 transition-all duration-300 hover:border-[#10B981]/40 hover:shadow-xl hover:shadow-emerald-500/10 sm:p-5">
                <div className="mb-5 flex items-center justify-between">
                  <p className="font-bold text-white">Recent Sales</p>
                  <span className="rounded-full bg-[#10B981]/10 px-3 py-1 text-xs font-bold text-[#10B981]">
                    Live
                  </span>
                </div>

                <div className="space-y-3">
                  {data.sales.map(([item, amount], index) => (
                    <div
                      key={`${activeRange}-${item}`}
                      className="group flex min-w-0 items-center justify-between gap-3 rounded-xl bg-white/5 p-3 text-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10"
                      style={{
                        animationDelay: `${index * 80}ms`,
                      }}
                    >
                      <span className="min-w-0 truncate text-slate-300 group-hover:text-white">
                        {item}
                      </span>
                      <span className="shrink-0 font-bold text-[#10B981]">
                        {amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-amber-400/20 bg-amber-400/10 p-4 transition-all duration-300 hover:border-amber-400/40">
              <div className="flex items-start gap-3">
                <div className="mt-1 h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-[#F59E0B]" />
                <div>
                  <p className="font-bold text-amber-300">Low Stock Alert</p>
                  <p className="mt-1 text-sm leading-6 text-slate-300">
                    USB-C Cable is running low. Only 4 units left in inventory.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
