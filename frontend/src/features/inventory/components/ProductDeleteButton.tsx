"use client";

import { useTransition } from "react";
import { softDeleteProductAction } from "@/app/(dashboard)/dashboard/inventory/actions";

type ProductDeleteButtonProps = {
  productId: string;
};

export function ProductDeleteButton({ productId }: ProductDeleteButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    const confirmed = window.confirm(
      "Remove this product from active inventory? Sales history will still remain later.",
    );

    if (!confirmed) return;

    startTransition(async () => {
      await softDeleteProductAction(productId);
    });
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      className="w-full rounded-xl border border-red-400/20 px-3 py-3 text-xs font-bold text-red-300 transition hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isPending ? "Removing..." : "Remove"}
    </button>
  );
}
