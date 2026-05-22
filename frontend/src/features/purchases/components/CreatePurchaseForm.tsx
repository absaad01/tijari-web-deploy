"use client";

import { useActionState, useMemo, useState } from "react";
import {
  createPurchaseAction,
  type PurchaseActionState,
} from "@/app/(dashboard)/dashboard/purchases/actions";
import type { PurchaseFormProduct } from "@/types/purchase.types";

type CreatePurchaseFormProps = {
  products: PurchaseFormProduct[];
};

const initialState: PurchaseActionState = {};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

export function CreatePurchaseForm({ products }: CreatePurchaseFormProps) {
  const [state, formAction, isPending] = useActionState(
    createPurchaseAction,
    initialState,
  );

  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [costPrice, setCostPrice] = useState(0);

  const selectedProduct = useMemo(() => {
    return products.find((product) => product.id === selectedProductId);
  }, [products, selectedProductId]);

  const totalCost = quantity * costPrice;

  const hasProducts = products.length > 0;

  return (
    <form
      action={formAction}
      className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5"
    >
      <div className="mb-5">
        <h2 className="text-xl font-black text-white">Record Stock-In</h2>
        <p className="mt-1 text-sm text-slate-400">
          Add newly purchased stock to an existing product.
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

      {!hasProducts && (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200">
          Add products in Inventory before recording stock-in.
        </div>
      )}

      <div className="mt-5 space-y-4">
        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Product
          </label>
          <select
            name="product_id"
            required
            disabled={!hasProducts}
            value={selectedProductId}
            onChange={(event) => {
              const productId = event.target.value;
              setSelectedProductId(productId);

              const product = products.find((item) => item.id === productId);
              setCostPrice(product?.cost_price ?? 0);
            }}
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">Select product</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} {product.sku ? `(${product.sku})` : ""}
              </option>
            ))}
          </select>

          {selectedProduct && (
            <p className="mt-2 text-xs text-slate-500">
              Current stock:{" "}
              <span className="font-bold text-slate-300">
                {selectedProduct.quantity}
              </span>
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-200">
              Quantity bought
            </label>
            <input
              name="quantity"
              type="number"
              min="1"
              required
              value={quantity}
              onChange={(event) => setQuantity(Number(event.target.value))}
              className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-slate-200">
              Cost price per unit
            </label>
            <input
              name="cost_price"
              type="number"
              min="0"
              step="0.01"
              required
              value={costPrice}
              onChange={(event) => setCostPrice(Number(event.target.value))}
              className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#020617]/70 p-4">
          <p className="text-sm text-slate-400">Total purchase cost</p>
          <p className="mt-2 text-2xl font-black text-[#10B981]">
            {formatCurrency(Number.isFinite(totalCost) ? totalCost : 0)}
          </p>
        </div>

        <button
          type="submit"
          disabled={isPending || !hasProducts}
          className="w-full rounded-xl bg-[#10B981] px-5 py-4 text-sm font-black text-[#020617] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Recording stock-in..." : "Record Stock-In"}
        </button>
      </div>
    </form>
  );
}
