"use client";

import { useActionState, useMemo, useState } from "react";
import { ArrowLeft, ScanLine, Search } from "lucide-react";
import { ImeiScanner } from "./ImeiScanner";
import {
  createSaleAction,
  type SaleActionState,
} from "@/app/(dashboard)/dashboard/sales/actions";
import type { SaleFormProduct } from "@/types/sales.types";
import { FormattedNumberInput } from "@/components/forms/FormattedNumberInput";

const initialState: SaleActionState = {};

const commonColours = [
  "Black",
  "White",
  "Gold",
  "Silver",
  "Blue",
  "Green",
  "Red",
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

function describeProduct(product: SaleFormProduct) {
  if (product.phone_type === "smartphone" && product.ram_gb && product.rom_gb) {
    return `${product.name} — ${product.ram_gb}/${product.rom_gb}GB`;
  }
  return product.name;
}

export function ScanSellFlow({
  phoneProducts,
  onCancel,
}: {
  phoneProducts: SaleFormProduct[];
  onCancel: () => void;
}) {
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] =
    useState<SaleFormProduct | null>(null);
  const [colour, setColour] = useState("");
  const [customColour, setCustomColour] = useState("");
  const [sellingPrice, setSellingPrice] = useState(0);
  const [scannerOpen, setScannerOpen] = useState(false);
  // Up to 3 SIM slots. imeis[0] is required once scanning starts;
  // 1 and 2 are optional (dual/triple-SIM feature phones).
  const [imeis, setImeis] = useState<string[]>([]);

  const [state, formAction, isPending] = useActionState(
    createSaleAction,
    initialState,
  );

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return phoneProducts;
    return phoneProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.sku?.toLowerCase().includes(query),
    );
  }, [phoneProducts, search]);

  const effectiveColour = colour === "Other" ? customColour : colour;
  const canScan = Boolean(selectedProduct && effectiveColour.trim());
  const nextSlotIndex = imeis.length; // 0, 1, or 2
  const nextSlotLabel = ["IMEI (SIM 1)", "IMEI (SIM 2)", "IMEI (SIM 3)"][
    nextSlotIndex
  ];
  const hasInvalidImei = imeis.some(
    (value, index) =>
      value.trim().length < 5 || imeis.indexOf(value) !== index,
  );

  function pickProduct(product: SaleFormProduct) {
    setSelectedProduct(product);
    setSellingPrice(product.selling_price);
  }

  function reset() {
    setSelectedProduct(null);
    setColour("");
    setCustomColour("");
    setSellingPrice(0);
    setImeis([]);
    setSearch("");
  }

  function handleScanConfirm(values: string[]) {
    setImeis((current) => [...current, ...values].slice(0, 3));
    setScannerOpen(false);
  }

  // --- Step 1: pick the phone ---
  if (!selectedProduct) {
    return (
      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5">
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center gap-2 text-sm font-bold text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={16} /> Back
        </button>

        <h2 className="mt-4 text-xl font-black text-white">Select the phone</h2>

        <div className="relative mt-4">
          <Search
            size={16}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search phone by name..."
            autoFocus
            className="w-full rounded-xl border border-white/10 bg-[#020617] py-3 pl-11 pr-4 text-white outline-none placeholder:text-slate-500 focus:border-[#10B981]"
          />
        </div>

        <div className="mt-4 max-h-96 space-y-2 overflow-y-auto">
          {filteredProducts.length === 0 && (
            <p className="py-6 text-center text-sm text-slate-500">
              No matching phones in stock.
            </p>
          )}

          {filteredProducts.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => pickProduct(product)}
              className="flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left transition hover:border-[#10B981]/40 hover:bg-white/10"
            >
              <span className="min-w-0">
                <span className="block truncate font-bold text-white">
                  {describeProduct(product)}
                </span>
                <span className="text-xs text-slate-500">
                  {product.quantity} in stock
                </span>
              </span>
              <span className="shrink-0 text-sm font-bold text-[#10B981]">
                {formatCurrency(product.selling_price)}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // --- Step 2 + 3: colour, then scan (unblurs once colour is set) ---
  return (
    <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5">
      <button
        type="button"
        onClick={reset}
        className="flex items-center gap-2 text-sm font-bold text-slate-400 transition hover:text-white"
      >
        <ArrowLeft size={16} /> Choose a different phone
      </button>

      <h2 className="mt-4 text-xl font-black text-white">
        {describeProduct(selectedProduct)}
      </h2>

      {state.error && (
        <div className="mt-4 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {state.error}
        </div>
      )}

      <div className="mt-5">
        <label className="mb-2 block text-sm font-bold text-slate-200">
          Colour
        </label>
        <div className="flex flex-wrap gap-2">
          {[...commonColours, "Other"].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setColour(option)}
              className={`rounded-full border px-4 py-2 text-sm font-bold transition ${
                colour === option
                  ? "border-[#10B981] bg-[#10B981]/10 text-[#10B981]"
                  : "border-white/10 text-slate-300 hover:bg-white/10"
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        {colour === "Other" && (
          <input
            value={customColour}
            onChange={(event) => setCustomColour(event.target.value)}
            placeholder="Enter colour"
            autoFocus
            className="mt-3 w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-[#10B981]"
          />
        )}
      </div>

      <div className="mt-5">
        <label className="mb-2 block text-sm font-bold text-slate-200">
          Selling price
        </label>
        <FormattedNumberInput
          key={`price-${selectedProduct.id}`}
          defaultValue={sellingPrice}
          allowDecimal
          onValueChange={setSellingPrice}
        />
      </div>

      {imeis.length > 0 && (
        <div className="mt-6 space-y-2">
          {imeis.map((value, index) => {
            const isDuplicate =
              imeis.filter((v) => v === value).length > 1;

            return (
              <div
                key={index}
                className={`rounded-xl border p-4 ${
                  isDuplicate
                    ? "border-red-400/40 bg-red-400/10"
                    : "border-emerald-400/30 bg-emerald-400/10"
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-300">
                    IMEI (SIM {index + 1})
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setImeis((current) =>
                        current.filter((_, i) => i !== index),
                      )
                    }
                    className="text-xs font-bold text-slate-500 transition hover:text-white"
                  >
                    Remove
                  </button>
                </div>

                <input
                  value={value}
                  onChange={(event) => {
                    const next = [...imeis];
                    next[index] = event.target.value;
                    setImeis(next);
                  }}
                  className="mt-1 w-full bg-transparent font-mono font-bold text-white outline-none"
                />

                {isDuplicate && (
                  <p className="mt-1 text-xs text-red-300">
                    Same as another SIM slot — fix before confirming.
                  </p>
                )}
              </div>
            );
          })}

          <p className="text-xs text-slate-500">
            Double-check these match the phone — they print on the receipt
            as proof of sale. Tap a value to correct a misread.
          </p>
        </div>
      )}

      {imeis.length < 3 && (
        <button
          type="button"
          onClick={() => canScan && setScannerOpen(true)}
          disabled={!canScan}
          title={!canScan ? "Choose a colour first" : undefined}
          className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-4 text-sm font-black transition ${
            canScan
              ? "bg-[#10B981] text-[#020617] hover:bg-emerald-400"
              : "cursor-not-allowed bg-white/5 text-slate-500 blur-[1px]"
          }`}
        >
          <ScanLine size={18} />
          {imeis.length === 0
            ? "Scan IMEI"
            : `Scan another SIM (${imeis.length}/3)`}
        </button>
      )}

      {imeis.length > 0 && imeis.length < 3 && (
        <p className="mt-2 text-center text-xs text-slate-500">
          Only {imeis.length} SIM{imeis.length > 1 ? "s" : ""} on this phone?
          Scroll down to confirm the sale — scanning more is optional.
        </p>
      )}

      {scannerOpen && (
        <ImeiScanner
          slotLabel={nextSlotLabel}
          alreadyScanned={imeis}
          allowMultiFill={imeis.length < 2}
          onConfirm={handleScanConfirm}
          onClose={() => setScannerOpen(false)}
        />
      )}

      {imeis.length > 0 && (
        <form action={formAction} className="mt-6 space-y-4">
          <input
            type="hidden"
            name="items"
            value={JSON.stringify([
              {
                product_id: selectedProduct.id,
                quantity: 1,
                selling_price: sellingPrice,
                imei1: imeis[0],
                imei2: imeis[1],
                imei3: imeis[2],
                colour: effectiveColour,
              },
            ])}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              name="customer_name"
              placeholder="Customer name (optional)"
              className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-[#10B981]"
            />
            <input
              name="customer_phone"
              type="tel"
              placeholder="Customer phone (optional)"
              className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-[#10B981]"
            />
          </div>

          <select
            name="payment_status"
            defaultValue="paid"
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
          >
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
          </select>

          <button
            type="submit"
            disabled={isPending || hasInvalidImei}
            title={
              hasInvalidImei
                ? "Fix the highlighted IMEI before confirming"
                : undefined
            }
            className="w-full rounded-xl bg-[#10B981] px-5 py-4 text-sm font-black text-[#020617] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Recording sale..." : "Confirm Sale"}
          </button>
        </form>
      )}
    </div>
  );
}
