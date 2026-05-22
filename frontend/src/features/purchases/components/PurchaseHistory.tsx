import type { PurchaseHistoryItem } from "@/types/purchase.types";

type PurchaseHistoryProps = {
  purchases: PurchaseHistoryItem[];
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

export function PurchaseHistory({ purchases }: PurchaseHistoryProps) {
  if (purchases.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-white/10 bg-[#1E293B]/50 p-8 text-center">
        <h2 className="text-xl font-black text-white">
          No stock-in records yet
        </h2>
        <p className="mt-2 text-slate-400">
          Purchases you record will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#1E293B]/70">
      <div className="border-b border-white/10 p-5">
        <h2 className="text-xl font-black text-white">Recent Stock-In</h2>
        <p className="mt-1 text-sm text-slate-400">
          Latest products added to inventory.
        </p>
      </div>

      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full min-w-[800px] text-left">
          <thead className="border-b border-white/10 bg-[#020617]/70">
            <tr>
              {["Product", "SKU", "Quantity", "Unit Cost", "Total", "Date"].map(
                (head) => (
                  <th
                    key={head}
                    className="px-5 py-4 text-xs font-black uppercase tracking-wide text-slate-400"
                  >
                    {head}
                  </th>
                ),
              )}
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
                  {formatDate(purchase.created_at)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 p-4 lg:hidden">
        {purchases.map((purchase) => (
          <article
            key={purchase.id}
            className="rounded-2xl border border-white/10 bg-[#020617]/60 p-4"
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

              <span className="shrink-0 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-black text-emerald-300">
                +{purchase.quantity}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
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
            </div>

            <p className="mt-4 text-xs text-slate-500">
              {formatDate(purchase.created_at)}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
