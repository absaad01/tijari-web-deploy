import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { CreateSaleForm } from "@/features/sales/components/CreateSaleForm";
import { SalesHistory } from "@/features/sales/components/SalesHistory";
import type { SaleFormProduct, SaleHistoryItem } from "@/types/sales.types";

export default async function SalesPage() {
  const { supabase, userId } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("business_id")
    .eq("id", userId)
    .single();

  const businessId = profile?.business_id;

  const { data: products } = businessId
    ? await supabase
        .from("products")
        .select(
          "id, name, sku, quantity, selling_price, cost_price, category, phone_type, ram_gb, rom_gb",
        )
        .eq("business_id", businessId)
        .eq("is_deleted", false)
        .order("name", { ascending: true })
    : { data: null };

  const { data: activeSales } = businessId
    ? await supabase
        .from("sales")
        .select("*")
        .eq("business_id", businessId)
        .eq("is_deleted", false)
        .order("created_at", { ascending: false })
        .limit(50)
    : { data: null };

  const { data: voidedSales, count: voidedSalesCount } = businessId
    ? await supabase
        .from("sales")
        .select("id, total_amount", { count: "exact" })
        .eq("business_id", businessId)
        .eq("is_deleted", true)
    : { data: null, count: 0 };

  const saleProducts = (products ?? []) as SaleFormProduct[];
  const sales = (activeSales ?? []) as SaleHistoryItem[];

  const totalRevenue = sales.reduce(
    (sum, item) => sum + Number(item.total_amount),
    0,
  );

  const totalProfit = sales.reduce(
    (sum, item) => sum + Number(item.total_profit),
    0,
  );

  const totalVoidedValue = (voidedSales ?? []).reduce(
    (sum, item) => sum + Number(item.total_amount),
    0,
  );

  return (
    <section className="space-y-5">
      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 sm:p-6">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
          Sales
        </p>

        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Sales Engine
            </h1>
            <p className="mt-3 max-w-2xl leading-7 text-slate-300">
              Record sales, automatically deduct stock, and track revenue and
              profit.
            </p>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {" "}
            <div className="rounded-2xl border border-white/10 bg-[#020617]/70 px-4 py-3">
              <p className="text-xs text-slate-400">Recent Revenue</p>
              <p className="mt-1 wrap-break-word text-lg font-black text-[#10B981] sm:text-xl">
                ₦{totalRevenue.toLocaleString("en-NG")}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#020617]/70 px-4 py-3">
              <p className="text-xs text-slate-400">Recent Profit</p>
              <p className="mt-1 wrap-break-word text-lg font-black text-white sm:text-xl">
                ₦{totalProfit.toLocaleString("en-NG")}
              </p>
            </div>
            <Link
              href="/dashboard/sales/deleted"
              className="rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 transition hover:bg-red-400/15"
            >
              <p className="text-xs text-red-200">Voided Sales</p>
              <p className="mt-1 wrap-break-word text-lg font-black text-red-300 sm:text-xl">
                {voidedSalesCount ?? 0}
              </p>
              <p className="mt-1 wrap-break-word text-xs text-red-200">
                ₦{totalVoidedValue.toLocaleString("en-NG")}
              </p>
            </Link>
          </div>
          <a
            href="/api/exports/sales"
            className="rounded-2xl border border-white/10 bg-[#020617]/70 px-4 py-3 text-center text-sm font-black text-slate-200 transition hover:bg-white/10"
          >
            Export Sales
          </a>
          <Link
            href="/dashboard/sales/scan"
            className="rounded-2xl bg-[#10B981] px-4 py-3 text-center text-sm font-black text-[#020617] transition hover:bg-emerald-400"
          >
            Scan to Sell
          </Link>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
        <CreateSaleForm products={saleProducts} />
        <SalesHistory sales={sales} />
      </div>
    </section>
  );
}
