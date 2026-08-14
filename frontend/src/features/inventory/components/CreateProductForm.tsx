"use client";

import { useActionState, useState } from "react";
import {
  createProductAction,
  type InventoryActionState,
} from "@/app/(dashboard)/dashboard/inventory/actions";
import { FormattedNumberInput } from "@/components/forms/FormattedNumberInput";
import { Smartphone, Phone, Package, ArrowLeft } from "lucide-react";

const initialState: InventoryActionState = {};

type Category = "phone" | "other" | null;
type PhoneType = "feature" | "smartphone" | null;

export function CreateProductForm() {
  const [state, formAction, isPending] = useActionState(
    createProductAction,
    initialState,
  );

  // Two-step picker before the actual form: what kind of product is
  // this, since that decides which fields even make sense to ask for.
  // Feature phones and "other" products don't have RAM/ROM; only
  // smartphones do, because that's what actually changes their price.
  const [category, setCategory] = useState<Category>(null);
  const [phoneType, setPhoneType] = useState<PhoneType>(null);

  const step = category === null ? "category" : category === "phone" && phoneType === null ? "phone-type" : "form";

  function reset() {
    setCategory(null);
    setPhoneType(null);
  }

  if (step === "category") {
    return (
      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5">
        <div className="mb-5">
          <h2 className="text-xl font-black text-white">Add Product</h2>
          <p className="mt-1 text-sm text-slate-400">
            What kind of product is this?
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setCategory("phone")}
            className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-[#020617]/60 p-6 text-center transition hover:border-[#10B981]/40 hover:bg-[#020617]"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#10B981]/10 text-[#10B981]">
              <Smartphone size={24} />
            </span>
            <span className="font-black text-white">Phone</span>
            <span className="text-xs text-slate-400">
              Feature phone or smartphone
            </span>
          </button>

          <button
            type="button"
            onClick={() => setCategory("other")}
            className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-[#020617]/60 p-6 text-center transition hover:border-[#10B981]/40 hover:bg-[#020617]"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#10B981]/10 text-[#10B981]">
              <Package size={24} />
            </span>
            <span className="font-black text-white">Other</span>
            <span className="text-xs text-slate-400">
              Watches, chargers, accessories, etc.
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (step === "phone-type") {
    return (
      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5">
        <button
          type="button"
          onClick={reset}
          className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={16} /> Back
        </button>

        <div className="mb-5">
          <h2 className="text-xl font-black text-white">What type of phone?</h2>
          <p className="mt-1 text-sm text-slate-400">
            Smartphones ask for RAM/ROM since that changes the price. Feature
            phones don&apos;t need that.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setPhoneType("feature")}
            className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-[#020617]/60 p-6 text-center transition hover:border-[#10B981]/40 hover:bg-[#020617]"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#10B981]/10 text-[#10B981]">
              <Phone size={22} />
            </span>
            <span className="font-black text-white">Feature Phone</span>
          </button>

          <button
            type="button"
            onClick={() => setPhoneType("smartphone")}
            className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-[#020617]/60 p-6 text-center transition hover:border-[#10B981]/40 hover:bg-[#020617]"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#10B981]/10 text-[#10B981]">
              <Smartphone size={22} />
            </span>
            <span className="font-black text-white">Smartphone</span>
          </button>
        </div>
      </div>
    );
  }

  // step === "form"
  const isSmartphone = category === "phone" && phoneType === "smartphone";
  const isFeaturePhone = category === "phone" && phoneType === "feature";

  return (
    <form
      action={formAction}
      className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5"
    >
      <button
        type="button"
        onClick={() => (category === "phone" ? setPhoneType(null) : reset())}
        className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-slate-400 transition hover:text-white"
      >
        <ArrowLeft size={16} /> Back
      </button>

      <div className="mb-5">
        <h2 className="text-xl font-black text-white">Add Product</h2>
        <p className="mt-1 text-sm text-slate-400">
          {isSmartphone && "Smartphone details."}
          {isFeaturePhone && "Feature phone details."}
          {category === "other" && "Add a product to your active inventory."}
        </p>
      </div>

      <input type="hidden" name="category" value={category ?? "other"} />
      {phoneType && <input type="hidden" name="phone_type" value={phoneType} />}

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
            {category === "phone" ? "Phone name" : "Product name"}
          </label>
          <input
            name="name"
            required
            placeholder={
              isSmartphone ? "iPhone 11 Pro" : isFeaturePhone ? "Nokia 105" : "iPhone 15 Case"
            }
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
          />
        </div>

        {isSmartphone && (
          <>
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-200">
                RAM (GB)
              </label>
              <input
                name="ram_gb"
                type="number"
                min={1}
                required
                placeholder="4"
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
                required
                placeholder="64"
                className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
              />
            </div>
          </>
        )}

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
          <FormattedNumberInput
            name="quantity"
            defaultValue={0}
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
            defaultValue={0}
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
            defaultValue={0}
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
            defaultValue={5}
            placeholder="5"
            required
            hideZero={false}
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
