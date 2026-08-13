import Link from "next/link";
import type { Product } from "@/types/product.types";
import { LowStockBadge } from "./LowStockBadge";
import { ProductDeleteButton } from "./ProductDeleteButton";

type ProductTableProps = {
  products: Product[];
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

export function ProductTable({ products }: ProductTableProps) {
  if (products.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-white/10 bg-[#1E293B]/50 p-8 text-center">
        <h2 className="text-xl font-black text-white">No products yet</h2>
        <p className="mt-2 text-slate-400">
          Add your first product to start tracking inventory.
        </p>
      </div>
    );
  }

  return (
    <div className="min-w-0 max-w-full overflow-hidden rounded-3xl border border-white/10 bg-[#1E293B]/70">
      <div className="hidden max-w-full overflow-x-auto lg:block">
        <table className="w-full min-w-225 text-left">
          <thead className="border-b border-white/10 bg-[#020617]/70">
            <tr>
              {[
                "Product",
                "SKU",
                "Qty",
                "Cost",
                "Selling",
                "Status",
                "Actions",
              ].map((head) => (
                <th
                  key={head}
                  className="px-5 py-4 text-xs font-black uppercase tracking-wide text-slate-400"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-white/10">
            {products.map((product) => (
              <tr key={product.id} className="transition hover:bg-white/5">
                <td className="px-5 py-4">
                  <p className="font-bold text-white">{product.name}</p>
                  {product.description && (
                    <p className="mt-1 line-clamp-1 text-sm text-slate-400">
                      {product.description}
                    </p>
                  )}
                </td>

                <td className="px-5 py-4 text-sm text-slate-300">
                  {product.sku ?? "—"}
                </td>

                <td className="px-5 py-4 font-black text-white">
                  {product.quantity}
                </td>

                <td className="px-5 py-4 text-sm text-slate-300">
                  {formatCurrency(product.cost_price)}
                </td>

                <td className="px-5 py-4 text-sm font-bold text-[#10B981]">
                  {formatCurrency(product.selling_price)}
                </td>

                <td className="px-5 py-4">
                  <LowStockBadge
                    quantity={product.quantity}
                    threshold={product.low_stock_threshold}
                  />
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/dashboard/inventory/${product.id}/edit`}
                      className="rounded-xl border border-white/10 px-3 py-2 text-xs font-bold text-slate-200 transition hover:bg-white/10"
                    >
                      Edit
                    </Link>

                    <ProductDeleteButton productId={product.id} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid gap-4 p-4 lg:hidden">
        {products.map((product) => (
          <div
            key={product.id}
            className="rounded-2xl border border-white/10 bg-[#020617]/60 p-4"
          >
            <div className="flex min-w-0 items-start justify-between gap-3">
              {" "}
              <div className="min-w-0">
                <h3 className="truncate font-black text-white">
                  {product.name}
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  {product.sku ?? "No SKU"}
                </p>
              </div>
              <LowStockBadge
                quantity={product.quantity}
                threshold={product.low_stock_threshold}
              />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
              <div className="min-w-0">
                <p className="text-slate-500">Qty</p>
                <p className="break-words font-black text-white">
                  {product.quantity}
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-slate-500">Cost</p>
                <p className="break-words font-bold text-slate-200">
                  {formatCurrency(product.cost_price)}
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-slate-500">Selling</p>
                <p className="break-words font-bold text-[#10B981]">
                  {formatCurrency(product.selling_price)}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link
                href={`/dashboard/inventory/${product.id}/edit`}
                className="rounded-xl border border-white/10 px-3 py-3 text-center text-xs font-bold text-slate-200"
              >
                Edit
              </Link>

              <ProductDeleteButton productId={product.id} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
