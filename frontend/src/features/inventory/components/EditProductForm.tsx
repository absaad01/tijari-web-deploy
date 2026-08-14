"use client";

import { useActionState } from "react";
import {
  updateProductAction,
  type InventoryActionState,
} from "@/app/(dashboard)/dashboard/inventory/actions";
import type { Product } from "@/types/product.types";
import { FormattedNumberInput } from "@/components/forms/FormattedNumberInput";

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

        {product.phone_type === "smartphone" && (
          <>
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-200">
                RAM (GB)
              </label>
              <input
                name="ram_gb"
                type="number"
                min={1}
                defaultValue={product.ram_gb ?? ""}
                className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-200">
                ROM (GB)
              </label>
              <input
                name="rom_gb"
                type="number"
                min={1}
                defaultValue={product.rom_gb ?? ""}
                className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
              />
            </div>
          </>
        )}

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Quantity
          </label>
          <FormattedNumberInput
            name="quantity"
            defaultValue={product.quantity}
            placeholder="0"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Cost price
          </label>
          <FormattedNumberInput
            name="cost_price"
            defaultValue={product.cost_price}
            placeholder="Cost price"
            allowDecimal
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Selling price
          </label>
          <FormattedNumberInput
            name="selling_price"
            defaultValue={product.selling_price}
            placeholder="Selling price"
            allowDecimal
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Low stock threshold
          </label>
          <FormattedNumberInput
            name="low_stock_threshold"
            defaultValue={product.low_stock_threshold}
            placeholder="5"
            required
            hideZero={false}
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
