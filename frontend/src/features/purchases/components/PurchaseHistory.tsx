import type { PurchaseHistoryItem } from "@/types/purchase.types";
import { StockInDeleteButton } from "./StockInDeleteButton";

type PurchaseHistoryProps = {
  purchases: PurchaseHistoryItem[];
  title?: string;
  subtitle?: string;
  showDeleteAction?: boolean;
  deletedView?: boolean;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function PurchaseHistory({
  purchases,
  title = "Recent Stock-In",
  subtitle = "Latest products added to inventory.",
  showDeleteAction = true,
  deletedView = false,
}: PurchaseHistoryProps) {
  if (purchases.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-white/10 bg-[#1E293B]/50 p-8 text-center">
        <h2 className="text-xl font-black text-white">
          {deletedView
            ? "No deleted stock-in records"
            : "No stock-in records yet"}
        </h2>
        <p className="mt-2 text-slate-400">
          {deletedView
            ? "Deleted stock-in records will appear here."
            : "Purchases you record will appear here."}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#1E293B]/70">
      <div className="border-b border-white/10 p-5">
        <h2 className="text-xl font-black text-white">{title}</h2>
        <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
      </div>

      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full min-w-225 text-left">
          <thead className="border-b border-white/10 bg-[#020617]/70">
            <tr>
              {[
                "Product",
                "SKU",
                "Quantity",
                "Unit Cost",
                "Total",
                deletedView ? "Deleted At" : "Date",
                "Status",
                ...(showDeleteAction ? ["Actions"] : []),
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
            {purchases.map((purchase) => (
              <tr key={purchase.id} className="transition hover:bg-white/5">
                <td className="px-5 py-4 font-bold text-white">
                  {purchase.product_name}
                </td>

                <td className="px-5 py-4 text-sm text-slate-300">
                  {purchase.product_sku ?? "—"}
                </td>

                <td className="px-5 py-4 font-black text-white">
                  +{purchase.quantity}
                </td>

                <td className="px-5 py-4 text-sm text-slate-300">
                  {formatCurrency(purchase.cost_price)}
                </td>

                <td className="px-5 py-4 text-sm font-bold text-[#10B981]">
                  {formatCurrency(purchase.total_cost)}
                </td>

                <td className="px-5 py-4 text-sm text-slate-400">
                  {formatDate(
                    deletedView && purchase.deleted_at
                      ? purchase.deleted_at
                      : purchase.created_at,
                  )}
                </td>

                <td className="px-5 py-4">
                  {deletedView ? (
                    <span className="rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-xs font-black text-red-300">
                      Deleted
                    </span>
                  ) : (
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-black text-emerald-300">
                      Active
                    </span>
                  )}
                </td>

                {showDeleteAction && (
                  <td className="px-5 py-4">
                    <StockInDeleteButton purchaseItemId={purchase.id} />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 p-4 lg:hidden">
        {purchases.map((purchase) => (
          <article
            key={purchase.id}
            className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#020617]/60 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate font-black text-white">
                  {purchase.product_name}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {purchase.product_sku ?? "No SKU"}
                </p>
              </div>

              <span
                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-black ${
                  deletedView
                    ? "border-red-400/30 bg-red-400/10 text-red-300"
                    : "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                }`}
              >
                {deletedView ? "Deleted" : `+${purchase.quantity}`}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-slate-500">Quantity</p>
                <p className="wrap-break-word font-bold text-slate-200">
                  +{purchase.quantity}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Unit cost</p>
                <p className="font-bold text-slate-200">
                  {formatCurrency(purchase.cost_price)}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Total</p>
                <p className="font-bold text-[#10B981]">
                  {formatCurrency(purchase.total_cost)}
                </p>
              </div>
              <div>
                <p className="text-slate-500">
                  {deletedView ? "Deleted" : "Recorded"}
                </p>
                <p className="font-bold text-slate-200">
                  {formatDate(
                    deletedView && purchase.deleted_at
                      ? purchase.deleted_at
                      : purchase.created_at,
                  )}
                </p>
              </div>
            </div>

            {showDeleteAction && (
              <div className="mt-4">
                <StockInDeleteButton purchaseItemId={purchase.id} />
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
