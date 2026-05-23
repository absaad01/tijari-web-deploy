import { requireUser } from "@/lib/auth";
import { InvoiceList } from "@/features/invoices/components/InvoiceList";
import type { SaleHistoryItem } from "@/types/sales.types";

export default async function InvoicesPage() {
  const { supabase, userId } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("business_id")
    .eq("id", userId)
    .single();

  const businessId = profile?.business_id;

  const { data: sales } = businessId
    ? await supabase
        .from("sales")
        .select("*")
        .eq("business_id", businessId)
        .eq("is_deleted", false)
        .order("created_at", { ascending: false })
        .limit(100)
    : { data: null };

  const activeSales = (sales ?? []) as SaleHistoryItem[];

  const paidCount = activeSales.filter(
    (sale) => sale.payment_status === "paid",
  ).length;

  const pendingCount = activeSales.filter(
    (sale) => sale.payment_status === "pending",
  ).length;

  return (
    <section className="space-y-5">
      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 sm:p-6">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
          Invoices
        </p>

        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Receipts & Invoices
            </h1>
            <p className="mt-3 max-w-2xl leading-7 text-slate-300">
              Every completed sale automatically generates a customer-facing
              receipt or invoice.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3">
              <p className="text-xs text-emerald-200">Paid Receipts</p>
              <p className="mt-1 text-xl font-black text-emerald-300">
                {paidCount}
              </p>
            </div>

            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-3">
              <p className="text-xs text-amber-200">Pending Invoices</p>
              <p className="mt-1 text-xl font-black text-amber-300">
                {pendingCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      <InvoiceList sales={activeSales} />
    </section>
  );
}
