import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { CreatePurchaseForm } from "@/features/purchases/components/CreatePurchaseForm";
import { PurchaseHistory } from "@/features/purchases/components/PurchaseHistory";
import type {
  PurchaseFormProduct,
  PurchaseHistoryItem,
} from "@/types/purchase.types";

export default async function PurchasesPage() {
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
        .select("id, name, sku, quantity, cost_price")
        .eq("business_id", businessId)
        .eq("is_deleted", false)
        .order("name", { ascending: true })
    : { data: null };

  const { data: activePurchases } = businessId
    ? await supabase
        .from("purchase_items")
        .select("*")
        .eq("business_id", businessId)
        .eq("is_deleted", false)
        .order("created_at", { ascending: false })
        .limit(50)
    : { data: null };

  const { data: deletedPurchases } = businessId
    ? await supabase
        .from("purchase_items")
        .select("id, quantity")
        .eq("business_id", businessId)
        .eq("is_deleted", true)
    : { data: null };

  const activeProducts = (products ?? []) as PurchaseFormProduct[];
  const recentPurchases = (activePurchases ?? []) as PurchaseHistoryItem[];

  const totalRecentStockIn = recentPurchases.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  const totalRecentCost = recentPurchases.reduce(
    (sum, item) => sum + Number(item.total_cost),
    0,
  );

  const totalDeletedUnits = (deletedPurchases ?? []).reduce(
    (sum, item) => sum + Number(item.quantity),
    0,
  );

  return (
    <section className="space-y-5">
      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 sm:p-6">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
          Purchases
        </p>

        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Stock-In
            </h1>
            <p className="mt-3 max-w-2xl leading-7 text-slate-300">
              Record newly purchased stock and automatically increase inventory
              quantity.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-[#020617]/70 px-4 py-3">
              <p className="text-xs text-slate-400">Recent Units Added</p>
              <p className="mt-1 text-xl font-black text-white">
                {totalRecentStockIn}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#020617]/70 px-4 py-3">
              <p className="text-xs text-slate-400">Recent Cost</p>
              <p className="mt-1 text-xl font-black text-[#10B981]">
                ₦{totalRecentCost.toLocaleString("en-NG")}
              </p>
            </div>

            <Link
              href="/dashboard/purchases/deleted"
              className="rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 transition hover:bg-red-400/15"
            >
              <p className="text-xs text-red-200">Deleted Units</p>
              <p className="mt-1 text-xl font-black text-red-300">
                {totalDeletedUnits}
              </p>
            </Link>
          </div>
          <a
            href="/api/exports/stock-in"
            className="rounded-2xl border border-white/10 bg-[#020617]/70 px-4 py-3 text-center text-sm font-black text-slate-200 transition hover:bg-white/10"
          >
            Export Stock-In
          </a>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
        <CreatePurchaseForm products={activeProducts} />
        <PurchaseHistory purchases={recentPurchases} />
      </div>
    </section>
  );
}
