"use client";

import { useActionState } from "react";
import {
  createProductAction,
  type InventoryActionState,
} from "@/app/(dashboard)/dashboard/inventory/actions";

const initialState: InventoryActionState = {};

export function CreateProductForm() {
  const [state, formAction, isPending] = useActionState(
    createProductAction,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5"
    >
      <div className="mb-5">
        <h2 className="text-xl font-black text-white">Add Product</h2>
        <p className="mt-1 text-sm text-slate-400">
          Add a product to your active inventory.
        </p>
      </div>

      {state.error && (
        <div className="mb-5 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {state.error}
        </div>
      )}

      {state.message && (
        <div className="mb-5 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
          {state.message}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Product name
          </label>
          <input
            name="name"
            required
            placeholder="iPhone 15 Case"
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            SKU <span className="text-slate-500">(optional)</span>
          </label>
          <input
            name="sku"
            placeholder="IPH-CASE-15"
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Quantity
          </label>
          <input
            name="quantity"
            type="number"
            min="0"
            defaultValue="0"
            required
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Cost price
          </label>
          <input
            name="cost_price"
            type="number"
            min="0"
            step="0.01"
            defaultValue="0"
            required
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Selling price
          </label>
          <input
            name="selling_price"
            type="number"
            min="0"
            step="0.01"
            defaultValue="0"
            required
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Low stock threshold
          </label>
          <input
            name="low_stock_threshold"
            type="number"
            min="0"
            defaultValue="5"
            required
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Description <span className="text-slate-500">(optional)</span>
          </label>
          <textarea
            name="description"
            rows={3}
            placeholder="Short product note..."
            className="w-full resize-none rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-5 w-full rounded-xl bg-[#10B981] px-5 py-4 text-sm font-black text-[#020617] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Adding product..." : "Add Product"}
      </button>
    </form>
  );
}
