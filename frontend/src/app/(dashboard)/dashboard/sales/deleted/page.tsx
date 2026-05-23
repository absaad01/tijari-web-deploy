import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { SalesHistory } from "@/features/sales/components/SalesHistory";
import type { SaleHistoryItem } from "@/types/sales.types";

export default async function VoidedSalesPage() {
  const { supabase, userId } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("business_id")
    .eq("id", userId)
    .single();

  const businessId = profile?.business_id;

  const { data: voidedSales } = businessId
    ? await supabase
        .from("sales")
        .select("*")
        .eq("business_id", businessId)
        .eq("is_deleted", true)
        .order("deleted_at", { ascending: false })
    : { data: null };

  const sales = (voidedSales ?? []) as SaleHistoryItem[];

  const totalVoidedSales = sales.length;

  const totalVoidedValue = sales.reduce(
    (sum, item) => sum + Number(item.total_amount),
    0,
  );

  return (
    <section className="space-y-5">
      <Link
        href="/dashboard/sales"
        className="inline-flex rounded-xl border border-white/10 px-4 py-2 text-sm font-bold text-slate-200 transition hover:bg-white/10"
      >
        ← Back to Sales
      </Link>

      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 sm:p-6">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-red-300">
          Voided Sales
        </p>

        <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
          Voided Sales History
        </h1>

        <p className="mt-3 max-w-2xl leading-7 text-slate-300">
          These sales were voided and stock was restored, but the records remain
          for audit history.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3">
            <p className="text-xs text-red-200">Total Voided Sales</p>
            <p className="mt-1 text-xl font-black text-red-300">
              {totalVoidedSales}
            </p>
          </div>

          <div className="rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3">
            <p className="text-xs text-red-200">Voided Sales Value</p>
            <p className="mt-1 text-xl font-black text-red-300">
              ₦{totalVoidedValue.toLocaleString("en-NG")}
            </p>
          </div>
        </div>
      </div>

      <SalesHistory
        sales={sales}
        title="Voided Sales"
        subtitle="Sales removed from active records but kept for history."
        showVoidAction={false}
        deletedView
      />
    </section>
  );
}
