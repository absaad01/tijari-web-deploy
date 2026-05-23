"use client";

import { useState, useTransition } from "react";
import { voidSaleAction } from "@/app/(dashboard)/dashboard/sales/actions";

type VoidSaleButtonProps = {
  saleId: string;
};

export function VoidSaleButton({ saleId }: VoidSaleButtonProps) {
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleVoidSale() {
    setError("");

    const confirmed = window.confirm(
      "Void this sale? This will restore the sold items back to inventory, but the sale will remain in voided sales history.",
    );

    if (!confirmed) return;

    startTransition(async () => {
      try {
        await voidSaleAction(saleId);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Could not void sale.",
        );
      }
    });
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleVoidSale}
        disabled={isPending}
        className="w-full rounded-xl border border-red-400/20 px-3 py-3 text-xs font-bold text-red-300 transition hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Voiding..." : "Void"}
      </button>

      {error && <p className="text-xs text-red-300">{error}</p>}
    </div>
  );
}
