"use client";

import { useState } from "react";
import Link from "next/link";
import { ScanLine, Search } from "lucide-react";
import { ScanSellFlow } from "./ScanSellFlow";
import type { SaleFormProduct } from "@/types/sales.types";

type SellChooserProps = {
  allProducts: SaleFormProduct[];
  phoneProducts: SaleFormProduct[];
};

export function SellChooser({ allProducts, phoneProducts }: SellChooserProps) {
  const [choice, setChoice] = useState<"none" | "scan">("none");

  if (choice === "scan") {
    return (
      <ScanSellFlow
        phoneProducts={phoneProducts}
        onCancel={() => setChoice("none")}
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <button
        type="button"
        onClick={() => setChoice("scan")}
        disabled={phoneProducts.length === 0}
        className="flex flex-col items-start gap-3 rounded-3xl border border-white/10 bg-[#1E293B]/70 p-6 text-left transition hover:border-[#10B981]/40 hover:bg-[#1E293B] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#10B981]/10 text-[#10B981]">
          <ScanLine size={24} />
        </span>
        <span className="font-black text-white">Scan</span>
        <span className="text-sm text-slate-400">
          {phoneProducts.length === 0
            ? "No phones in stock yet."
            : "Sell a phone by scanning its IMEI for the receipt."}
        </span>
      </button>

      <Link
        href="/dashboard/sales"
        className="flex flex-col items-start gap-3 rounded-3xl border border-white/10 bg-[#1E293B]/70 p-6 text-left transition hover:border-[#10B981]/40 hover:bg-[#1E293B]"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#10B981]/10 text-[#10B981]">
          <Search size={24} />
        </span>
        <span className="font-black text-white">Manual</span>
        <span className="text-sm text-slate-400">
          Search and sell anything from stock — phones or accessories.
        </span>
      </Link>

      {allProducts.length === 0 && (
        <p className="sm:col-span-2 text-sm text-amber-300">
          Add products in Inventory before recording sales.
        </p>
      )}
    </div>
  );
}
