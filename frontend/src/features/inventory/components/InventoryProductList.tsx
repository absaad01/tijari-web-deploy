"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/types/product.types";
import { ProductTable } from "./ProductTable";

type InventoryProductListProps = {
  products: Product[];
};

export function InventoryProductList({ products }: InventoryProductListProps) {
  const [query, setQuery] = useState("");

  const filteredProducts = useMemo(() => {
    const search = query.trim().toLowerCase();

    if (!search) return products;

    return products.filter((product) => {
      const name = product.name.toLowerCase();
      const sku = product.sku?.toLowerCase() ?? "";
      const description = product.description?.toLowerCase() ?? "";

      return (
        name.includes(search) ||
        sku.includes(search) ||
        description.includes(search)
      );
    });
  }, [products, query]);

  return (
    <div className="min-w-0 max-w-full space-y-4 overflow-hidden">
      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-4">
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, SKU, or description..."
            className="w-full min-w-0 rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-[#10B981] sm:max-w-md"
          />

          <p className="shrink-0 text-sm text-slate-400">
            Showing{" "}
            <span className="font-bold text-white">
              {filteredProducts.length}
            </span>{" "}
            of <span className="font-bold text-white">{products.length}</span>
          </p>
        </div>
      </div>

      <ProductTable products={filteredProducts} />
    </div>
  );
}
