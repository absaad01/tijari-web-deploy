"use client";

import { useState, useTransition } from "react";
import { softDeleteStockInAction } from "@/app/(dashboard)/dashboard/purchases/actions";

type StockInDeleteButtonProps = {
  purchaseItemId: string;
};

export function StockInDeleteButton({
  purchaseItemId,
}: StockInDeleteButtonProps) {
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    setError("");

    const confirmed = window.confirm(
      "Delete this stock-in record? This will reverse the added quantity from inventory, but the record will remain in deleted stock-in history.",
    );

    if (!confirmed) return;

    startTransition(async () => {
      try {
        await softDeleteStockInAction(purchaseItemId);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Could not delete stock-in record.",
        );
      }
    });
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleDelete}
        disabled={isPending}
        className="w-full rounded-xl border border-red-400/20 px-3 py-3 text-xs font-bold text-red-300 transition hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Deleting..." : "Delete"}
      </button>

      {error && <p className="text-xs text-red-300">{error}</p>}
    </div>
  );
}
