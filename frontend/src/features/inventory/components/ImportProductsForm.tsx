"use client";

import { useActionState } from "react";
import {
  importProductsAction,
  type InventoryActionState,
} from "@/app/(dashboard)/dashboard/inventory/actions";

const initialState: InventoryActionState = {};

export function ImportProductsForm() {
  const [state, formAction, isPending] = useActionState(
    importProductsAction,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5"
    >
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#3B82F6]">
          CSV Import
        </p>

        <h2 className="mt-3 text-2xl font-black text-white">Import Products</h2>

        <p className="mt-2 text-sm leading-6 text-slate-400">
          Upload a CSV file to add products faster. Required columns are name,
          cost_price, and selling_price.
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

      <div className="mt-6 rounded-2xl border border-white/10 bg-[#020617]/70 p-4">
        <p className="text-sm font-black text-white">CSV columns</p>

        <p className="mt-2 wrap-break-word text-sm leading-6 text-slate-400">
          name, sku, description, category, phone_type, ram_gb, rom_gb,
          quantity, cost_price, selling_price, low_stock_threshold
        </p>
      </div>

      <input
        type="file"
        name="csv_file"
        accept=".csv,text/csv"
        required
        className="mt-5 w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-[#10B981] file:px-4 file:py-2 file:text-sm file:font-black file:text-[#020617]"
      />

      <button
        type="submit"
        disabled={isPending}
        className="mt-5 w-full rounded-xl bg-[#10B981] px-5 py-4 text-sm font-black text-[#020617] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Importing..." : "Import Products"}
      </button>
    </form>
  );
}
