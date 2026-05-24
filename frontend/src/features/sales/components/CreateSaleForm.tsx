"use client";

import { useActionState, useMemo, useState } from "react";
import {
  createSaleAction,
  type SaleActionState,
} from "@/app/(dashboard)/dashboard/sales/actions";
import type { SaleCartItem, SaleFormProduct } from "@/types/sales.types";

type CreateSaleFormProps = {
  products: SaleFormProduct[];
};

const initialState: SaleActionState = {};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

export function CreateSaleForm({ products }: CreateSaleFormProps) {
  const [state, formAction, isPending] = useActionState(
    handleSaleAction,
    initialState,
  );

  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [sellingPrice, setSellingPrice] = useState(0);
  const [cart, setCart] = useState<SaleCartItem[]>([]);
  const [localError, setLocalError] = useState("");

  async function handleSaleAction(
    previousState: SaleActionState,
    formData: FormData,
  ): Promise<SaleActionState> {
    const result = await createSaleAction(previousState, formData);

    if (result.message) {
      setCart([]);
      setSelectedProductId("");
      setQuantity(1);
      setSellingPrice(0);
      setLocalError("");
    }

    return result;
  }

  const selectedProduct = useMemo(() => {
    return products.find((product) => product.id === selectedProductId);
  }, [products, selectedProductId]);

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.quantity * item.selling_price,
    0,
  );

  const hasProducts = products.length > 0;

  function handleProductChange(productId: string) {
    setSelectedProductId(productId);
    setLocalError("");

    const product = products.find((item) => item.id === productId);

    setSellingPrice(product?.selling_price ?? 0);
    setQuantity(1);
  }

  function addToCart() {
    setLocalError("");

    if (!selectedProduct) {
      setLocalError("Select a product first.");
      return;
    }

    if (quantity < 1) {
      setLocalError("Quantity must be at least 1.");
      return;
    }

    if (sellingPrice < 0) {
      setLocalError("Selling price cannot be negative.");
      return;
    }

    const existingItem = cart.find(
      (item) => item.product_id === selectedProduct.id,
    );

    const newQuantity = existingItem
      ? existingItem.quantity + quantity
      : quantity;

    if (newQuantity > selectedProduct.quantity) {
      setLocalError(
        `Only ${selectedProduct.quantity} units available for ${selectedProduct.name}.`,
      );
      return;
    }

    setCart((current) => {
      if (existingItem) {
        return current.map((item) =>
          item.product_id === selectedProduct.id
            ? {
                ...item,
                quantity: newQuantity,
                selling_price: sellingPrice,
              }
            : item,
        );
      }

      return [
        ...current,
        {
          product_id: selectedProduct.id,
          name: selectedProduct.name,
          sku: selectedProduct.sku,
          available_quantity: selectedProduct.quantity,
          quantity,
          selling_price: sellingPrice,
        },
      ];
    });
  }

  function removeFromCart(productId: string) {
    setCart((current) =>
      current.filter((item) => item.product_id !== productId),
    );
  }

  const salePayload = cart.map((item) => ({
    product_id: item.product_id,
    quantity: item.quantity,
    selling_price: item.selling_price,
  }));

  return (
    <form
      action={formAction}
      className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5"
    >
      <div className="mb-5">
        <h2 className="text-xl font-black text-white">Record Sale</h2>
        <p className="mt-1 text-sm text-slate-400">
          Select products, add them to cart, and record the sale.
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

      {localError && (
        <div className="mb-5 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
          {localError}
        </div>
      )}

      {!hasProducts && (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200">
          Add products in Inventory before recording sales.
        </div>
      )}

      <input type="hidden" name="items" value={JSON.stringify(salePayload)} />

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Customer name <span className="text-slate-500">(optional)</span>
          </label>
          <input
            name="customer_name"
            placeholder="Customer name"
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-[#10B981]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Customer phone <span className="text-slate-500">(optional)</span>
          </label>
          <input
            name="customer_phone"
            type="tel"
            placeholder="08012345678"
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-[#10B981]"
          />
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Product
          </label>

          <select
            value={selectedProductId}
            onChange={(event) => handleProductChange(event.target.value)}
            disabled={!hasProducts}
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">Select product</option>
            {products.map((product) => (
              <option
                key={product.id}
                value={product.id}
                disabled={product.quantity <= 0}
              >
                {product.name} {product.sku ? `(${product.sku})` : ""} —{" "}
                {product.quantity} left
              </option>
            ))}
          </select>

          {selectedProduct && (
            <p className="mt-2 text-xs text-slate-500">
              Available stock:{" "}
              <span className="font-bold text-slate-300">
                {selectedProduct.quantity}
              </span>
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-200">
              Quantity sold
            </label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(event) => setQuantity(Number(event.target.value))}
              className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-slate-200">
              Selling price
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={sellingPrice}
              onChange={(event) => setSellingPrice(Number(event.target.value))}
              className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={addToCart}
          disabled={!hasProducts}
          className="w-full rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 px-5 py-3 text-sm font-black text-[#10B981] transition hover:bg-[#10B981]/15 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Add Item to Sale
        </button>

        <div className="rounded-2xl border border-white/10 bg-[#020617]/70 p-4">
          <div className="mb-4 flex items-center justify-between">
            <p className="font-black text-white">Sale Cart</p>
            <p className="text-sm text-slate-400">{cart.length} item(s)</p>
          </div>

          {cart.length === 0 ? (
            <p className="text-sm text-slate-500">No items added yet.</p>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.product_id}
                  className="rounded-xl border border-white/10 bg-white/5 p-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-white">
                        {item.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.sku ?? "No SKU"} • Qty {item.quantity}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.product_id)}
                      className="shrink-0 text-xs font-bold text-red-300"
                    >
                      Remove
                    </button>
                  </div>

                  <p className="mt-3 text-sm font-bold text-[#10B981]">
                    {formatCurrency(item.quantity * item.selling_price)}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-5 border-t border-white/10 pt-4">
            <p className="text-sm text-slate-400">Total Amount</p>
            <p className="mt-1 text-2xl font-black text-[#10B981]">
              {formatCurrency(totalAmount)}
            </p>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Payment Status
          </label>

          <select
            name="payment_status"
            defaultValue="paid"
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
          >
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={isPending || cart.length === 0}
          className="w-full rounded-xl bg-[#10B981] px-5 py-4 text-sm font-black text-[#020617] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Recording sale..." : "Record Sale"}
        </button>
      </div>
    </form>
  );
}
