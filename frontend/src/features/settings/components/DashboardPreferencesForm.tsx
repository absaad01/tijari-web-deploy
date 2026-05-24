"use client";

import { useActionState } from "react";
import {
  updateDashboardPreferencesAction,
  type SettingsActionState,
} from "@/app/(dashboard)/dashboard/settings/actions";

type DashboardPreferencesFormProps = {
  preferences: {
    show_inventory_worth: boolean;
    show_sales_summary: boolean;
    show_purchase_summary: boolean;
    show_profit_summary: boolean;
    show_low_stock_alerts: boolean;
  };
};

const initialState: SettingsActionState = {};

const preferenceItems = [
  {
    name: "show_inventory_worth",
    title: "Inventory Worth",
    description: "Show total inventory value on the dashboard.",
  },
  {
    name: "show_sales_summary",
    title: "Sales Summary",
    description: "Show revenue and sales count cards.",
  },
  {
    name: "show_purchase_summary",
    title: "Purchase Summary",
    description: "Show stock-in purchase cost cards.",
  },
  {
    name: "show_profit_summary",
    title: "Profit Summary",
    description: "Show profit analytics cards.",
  },
  {
    name: "show_low_stock_alerts",
    title: "Low Stock Alerts",
    description: "Show products that need restocking.",
  },
] as const;

function ToggleSwitch({
  name,
  defaultChecked,
}: {
  name: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="relative inline-flex cursor-pointer items-center">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="peer sr-only"
      />

      <span className="h-7 w-12 rounded-full border border-white/10 bg-[#020617] transition-all duration-300 peer-checked:border-[#10B981]/40 peer-checked:bg-[#10B981]" />

      <span className="absolute left-1 top-1 h-5 w-5 rounded-full bg-slate-400 transition-all duration-300 peer-checked:translate-x-5 peer-checked:bg-[#020617]" />
    </label>
  );
}

export function DashboardPreferencesForm({
  preferences,
}: DashboardPreferencesFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateDashboardPreferencesAction,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5"
    >
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#3B82F6]">
          Dashboard Preferences
        </p>

        <h2 className="mt-3 text-2xl font-black text-white">
          Customize Dashboard
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-400">
          Choose which cards and insights should appear on your dashboard.
        </p>
      </div>

      {state.error && (
        <div className="mt-5 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {state.error}
        </div>
      )}

      {state.message && (
        <div className="mt-5 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
          {state.message}
        </div>
      )}

      <div className="mt-6 space-y-3">
        {preferenceItems.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#020617]/70 p-4 transition hover:bg-[#020617]"
          >
            <div className="min-w-0">
              <p className="font-black text-white">{item.title}</p>
              <p className="mt-1 text-sm leading-6 text-slate-400">
                {item.description}
              </p>
            </div>

            <div className="shrink-0">
              <ToggleSwitch
                name={item.name}
                defaultChecked={preferences[item.name]}
              />
            </div>
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-6 w-full rounded-xl bg-[#10B981] px-5 py-4 text-sm font-black text-[#020617] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {isPending ? "Saving..." : "Save Preferences"}
      </button>
    </form>
  );
}
