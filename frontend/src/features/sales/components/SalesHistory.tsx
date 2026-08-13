import type { SaleHistoryItem } from "@/types/sales.types";
import { VoidSaleButton } from "./VoidSaleButton";
import Link from "next/link";

type SalesHistoryProps = {
  sales: SaleHistoryItem[];
  title?: string;
  subtitle?: string;
  showVoidAction?: boolean;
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

export function SalesHistory({
  sales,
  title = "Recent Sales",
  subtitle = "Latest completed sales.",
  showVoidAction = true,
  deletedView = false,
}: SalesHistoryProps) {
  if (sales.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-white/10 bg-[#1E293B]/50 p-8 text-center">
        <h2 className="text-xl font-black text-white">
          {deletedView ? "No voided sales yet" : "No sales yet"}
        </h2>
        <p className="mt-2 text-slate-400">
          {deletedView
            ? "Voided sales will appear here."
            : "Sales you record will appear here."}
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
        <table className="w-full min-w-212.5 text-left">
          <thead className="border-b border-white/10 bg-[#020617]/70">
            <tr>
              {[
                "Sale No.",
                "Amount",
                "Profit",
                "Payment",
                deletedView ? "Voided At" : "Date",
                "Status",
                ...(showVoidAction ? ["Actions"] : []),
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
            {sales.map((sale) => (
              <tr key={sale.id} className="transition hover:bg-white/5">
                <td className="px-5 py-4 font-bold text-white">
                  {sale.sale_number}
                </td>

                <td className="px-5 py-4 font-bold text-[#10B981]">
                  {formatCurrency(Number(sale.total_amount))}
                </td>

                <td className="px-5 py-4 text-sm text-slate-300">
                  {formatCurrency(Number(sale.total_profit))}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${
                      sale.payment_status === "paid"
                        ? "border border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                        : "border border-amber-400/30 bg-amber-400/10 text-amber-300"
                    }`}
                  >
                    {sale.payment_status}
                  </span>
                </td>

                <td className="px-5 py-4 text-sm text-slate-400">
                  {formatDate(
                    deletedView && sale.deleted_at
                      ? sale.deleted_at
                      : sale.created_at,
                  )}
                </td>

                <td className="px-5 py-4">
                  {deletedView ? (
                    <span className="rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-xs font-black text-red-300">
                      Voided
                    </span>
                  ) : (
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-black text-emerald-300">
                      Active
                    </span>
                  )}
                </td>

                {showVoidAction && (
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/sales/${sale.id}/receipt`}
                        className="rounded-xl border border-white/10 px-3 py-3 text-xs font-bold text-slate-200 transition hover:bg-white/10"
                      >
                        Receipt
                      </Link>

                      <VoidSaleButton saleId={sale.id} />
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 p-4 lg:hidden">
        {sales.map((sale) => (
          <article
            key={sale.id}
            className="rounded-2xl border border-white/10 bg-[#020617]/60 p-4"
          >
            <div className="flex min-w-0 items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate font-black text-white">
                  {sale.sale_number}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {formatDate(
                    deletedView && sale.deleted_at
                      ? sale.deleted_at
                      : sale.created_at,
                  )}
                </p>
              </div>

              <span
                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-black ${
                  deletedView
                    ? "border-red-400/30 bg-red-400/10 text-red-300"
                    : sale.payment_status === "paid"
                      ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                      : "border-amber-400/30 bg-amber-400/10 text-amber-300"
                }`}
              >
                {deletedView ? "Voided" : sale.payment_status}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="min-w-0">
                <p className="text-slate-500">Amount</p>
                <p className="break-words font-bold text-[#10B981]">
                  {formatCurrency(Number(sale.total_amount))}
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-slate-500">Profit</p>
                <p className="break-words font-bold text-slate-200">
                  {formatCurrency(Number(sale.total_profit))}
                </p>
              </div>
            </div>

            {showVoidAction && (
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Link
                  href={`/dashboard/sales/${sale.id}/receipt`}
                  className="rounded-xl border border-white/10 px-3 py-3 text-center text-xs font-bold text-slate-200"
                >
                  Receipt
                </Link>

                <VoidSaleButton saleId={sale.id} />
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
