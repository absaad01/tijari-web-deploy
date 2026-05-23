import Link from "next/link";
import type { SaleHistoryItem } from "@/types/sales.types";

type InvoiceListProps = {
  sales: SaleHistoryItem[];
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function InvoiceList({ sales }: InvoiceListProps) {
  if (sales.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-white/10 bg-[#1E293B]/50 p-8 text-center">
        <h2 className="text-xl font-black text-white">No invoices yet</h2>
        <p className="mt-2 text-slate-400">
          Record a sale and its invoice/receipt will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {sales.map((sale) => (
        <Link
          key={sale.id}
          href={`/dashboard/sales/${sale.id}/receipt`}
          className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 transition hover:-translate-y-1 hover:border-[#10B981]/40"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#10B981]">
                {sale.payment_status === "paid" ? "Receipt" : "Invoice"}
              </p>
              <h3 className="mt-2 text-xl font-black text-white">
                {sale.sale_number}
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                {sale.customer_name || "Walk-in Customer"} •{" "}
                {formatDate(sale.created_at)}
              </p>
            </div>

            <div className="sm:text-right">
              <p className="text-2xl font-black text-[#10B981]">
                {formatCurrency(sale.total_amount)}
              </p>
              <p
                className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-black uppercase ${
                  sale.payment_status === "paid"
                    ? "border border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                    : "border border-amber-400/30 bg-amber-400/10 text-amber-300"
                }`}
              >
                {sale.payment_status}
              </p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
