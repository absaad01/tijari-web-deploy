"use client";

import { useActionState, useState } from "react";
import { ScanLine } from "lucide-react";
import {
  registerUnitAction,
  type UnitActionState,
} from "@/app/(dashboard)/dashboard/inventory/unit-actions";
import { BarcodeScanner } from "./BarcodeScanner";

const initialState: UnitActionState = {};

export function RegisterUnitForm({
  productId,
  defaultCostPrice,
}: {
  productId: string;
  defaultCostPrice: number;
}) {
  const [state, formAction, isPending] = useActionState(
    registerUnitAction,
    initialState,
  );
  const [scannerOpen, setScannerOpen] = useState(false);
  const [imei1, setImei1] = useState("");

  return (
    <div className="rounded-2xl border border-white/10 bg-[#020617]/60 p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-black text-white">Register a unit (IMEI)</h3>
        <button
          type="button"
          onClick={() => setScannerOpen(true)}
          className="flex items-center gap-2 rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 px-3 py-2 text-xs font-black text-[#10B981] transition hover:bg-[#10B981]/20"
        >
          <ScanLine size={16} />
          Scan
        </button>
      </div>

      <p className="mt-2 text-sm text-slate-400">
        Add each physical phone as its own unit so it can be sold by
        scanning the IMEI at checkout.
      </p>

      {state.error && (
        <div className="mt-4 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {state.error}
        </div>
      )}

      {state.message && (
        <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
          {state.message}
        </div>
      )}

      <form action={formAction} className="mt-4 space-y-4">
        <input type="hidden" name="product_id" value={productId} />

        <div>
          <label
            htmlFor="imei1"
            className="mb-2 block text-sm font-bold text-slate-200"
          >
            IMEI 1
          </label>
          <input
            id="imei1"
            name="imei1"
            type="text"
            required
            value={imei1}
            onChange={(event) => setImei1(event.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#1E293B] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-[#10B981]"
            placeholder="Scan or type the IMEI"
          />
        </div>

        <div>
          <label
            htmlFor="imei2"
            className="mb-2 block text-sm font-bold text-slate-200"
          >
            IMEI 2 <span className="font-normal text-slate-500">(optional, dual-SIM)</span>
          </label>
          <input
            id="imei2"
            name="imei2"
            type="text"
            className="w-full rounded-xl border border-white/10 bg-[#1E293B] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-[#10B981]"
            placeholder="Second IMEI if this device has one"
          />
        </div>

        <div>
          <label
            htmlFor="cost_price"
            className="mb-2 block text-sm font-bold text-slate-200"
          >
            Cost price
          </label>
          <input
            id="cost_price"
            name="cost_price"
            type="number"
            step="0.01"
            min="0"
            defaultValue={defaultCostPrice || undefined}
            className="w-full rounded-xl border border-white/10 bg-[#1E293B] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-[#10B981]"
            placeholder={String(defaultCostPrice || 0)}
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl bg-[#10B981] px-5 py-3.5 text-sm font-black text-[#020617] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Registering..." : "Register unit"}
        </button>
      </form>

      {scannerOpen && (
        <BarcodeScanner
          onScan={(text) => {
            setImei1(text);
            setScannerOpen(false);
          }}
          onClose={() => setScannerOpen(false)}
        />
      )}
    </div>
  );
}
