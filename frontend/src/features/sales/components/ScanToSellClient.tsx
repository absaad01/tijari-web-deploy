"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ScanLine, CheckCircle2, Loader2 } from "lucide-react";
import { BarcodeScanner } from "@/features/inventory/components/BarcodeScanner";
import {
  lookupUnitByImeiAction,
  type ScannedUnit,
} from "@/app/(dashboard)/dashboard/inventory/unit-actions";
import {
  createSaleAction,
  type SaleActionState,
} from "@/app/(dashboard)/dashboard/sales/actions";

const initialState: SaleActionState = {};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

export function ScanToSellClient() {
  const router = useRouter();
  const [scannerOpen, setScannerOpen] = useState(false);
  const [manualImei, setManualImei] = useState("");
  const [unit, setUnit] = useState<ScannedUnit | null>(null);
  const [lookupError, setLookupError] = useState("");
  const [isLookingUp, startLookup] = useTransition();
  const [saleState, submitSale, isSelling] = useActionState(
    createSaleAction,
    initialState,
  );

  function lookup(imei: string) {
    setLookupError("");
    setUnit(null);
    startLookup(async () => {
      const result = await lookupUnitByImeiAction(imei);
      if (result.error) {
        setLookupError(result.error);
      } else if (result.unit) {
        setUnit(result.unit);
      }
    });
  }

  if (saleState.message) {
    return (
      <div className="rounded-3xl border border-emerald-400/30 bg-emerald-400/10 p-8 text-center">
        <CheckCircle2 className="mx-auto text-emerald-300" size={40} />
        <h2 className="mt-4 text-xl font-black text-white">Sale recorded</h2>
        <p className="mt-2 text-slate-300">
          The unit has been marked sold and removed from stock.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => {
              setUnit(null);
              setManualImei("");
              router.refresh();
            }}
            className="rounded-xl bg-[#10B981] px-5 py-3 text-sm font-black text-[#020617] transition hover:bg-emerald-400"
          >
            Scan another
          </button>
          <button
            type="button"
            onClick={() => router.push("/dashboard/sales")}
            className="rounded-xl border border-white/10 px-5 py-3 text-sm font-black text-slate-200 transition hover:bg-white/10"
          >
            View sales
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-6 text-center">
        <button
          type="button"
          onClick={() => setScannerOpen(true)}
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#10B981]/10 text-[#10B981] transition hover:bg-[#10B981]/20"
        >
          <ScanLine size={28} />
        </button>
        <p className="mt-4 font-black text-white">Scan a device IMEI</p>
        <p className="mt-1 text-sm text-slate-400">
          Point the camera at the barcode under the IMEI on the phone box.
        </p>

        <div className="mx-auto mt-5 flex max-w-sm gap-2">
          <input
            type="text"
            value={manualImei}
            onChange={(event) => setManualImei(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") lookup(manualImei);
            }}
            placeholder="Or type the IMEI"
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-[#10B981]"
          />
          <button
            type="button"
            onClick={() => lookup(manualImei)}
            disabled={isLookingUp}
            className="shrink-0 rounded-xl border border-white/10 px-4 py-3 text-sm font-black text-slate-200 transition hover:bg-white/10 disabled:opacity-60"
          >
            {isLookingUp ? <Loader2 className="animate-spin" size={16} /> : "Find"}
          </button>
        </div>

        {lookupError && (
          <p className="mt-3 text-sm text-amber-300">{lookupError}</p>
        )}
      </div>

      {saleState.error && (
        <div className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {saleState.error}
        </div>
      )}

      {unit && (
        <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-6">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
            Found unit
          </p>
          <h2 className="mt-2 text-2xl font-black text-white">
            {unit.product_name}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            IMEI: {unit.imei1}
            {unit.product_sku ? ` · SKU: ${unit.product_sku}` : ""}
          </p>
          <p className="mt-4 text-3xl font-black text-[#10B981]">
            {formatCurrency(unit.selling_price)}
          </p>

          <form action={submitSale} className="mt-6">
            <input type="hidden" name="payment_status" value="paid" />
            <input type="hidden" name="customer_name" value="" />
            <input type="hidden" name="customer_phone" value="" />
            <input
              type="hidden"
              name="items"
              value={JSON.stringify([
                {
                  product_id: unit.product_id,
                  quantity: 1,
                  selling_price: unit.selling_price,
                  unit_id: unit.id,
                },
              ])}
            />
            <button
              type="submit"
              disabled={isSelling}
              className="w-full rounded-xl bg-[#10B981] px-5 py-4 text-sm font-black text-[#020617] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSelling ? "Recording sale..." : "Confirm sale"}
            </button>
          </form>
        </div>
      )}

      {scannerOpen && (
        <BarcodeScanner
          onScan={(text) => {
            setScannerOpen(false);
            setManualImei(text);
            lookup(text);
          }}
          onClose={() => setScannerOpen(false)}
        />
      )}
    </div>
  );
}
