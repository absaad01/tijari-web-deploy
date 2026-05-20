"use client";

import { useActionState } from "react";
import {
  updateProductAction,
  type InventoryActionState,
} from "@/app/(dashboard)/dashboard/inventory/actions";
import type { Product } from "@/types/product.types";

type EditProductFormProps = {
  product: Product;
};

const initialState: InventoryActionState = {};

export function EditProductForm({ product }: EditProductFormProps) {
  const updateAction = updateProductAction.bind(null, product.id);

  const [state, formAction, isPending] = useActionState(
    updateAction,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5"
    >
      <div className="mb-5">
        <h1 className="text-2xl font-black text-white">Edit Product</h1>
        <p className="mt-1 text-sm text-slate-400">
          Update product details before sales begin using it heavily.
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
            defaultValue={product.name}
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            SKU
          </label>
          <input
            name="sku"
            defaultValue={product.sku ?? ""}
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
            defaultValue={product.quantity}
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
            defaultValue={product.cost_price}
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
            defaultValue={product.selling_price}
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
            defaultValue={product.low_stock_threshold}
            required
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Description
          </label>
          <textarea
            name="description"
            rows={3}
            defaultValue={product.description ?? ""}
            className="w-full resize-none rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-5 w-full rounded-xl bg-[#10B981] px-5 py-4 text-sm font-black text-[#020617] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Saving changes..." : "Save Changes"}
      </button>
    </form>
  );
}
