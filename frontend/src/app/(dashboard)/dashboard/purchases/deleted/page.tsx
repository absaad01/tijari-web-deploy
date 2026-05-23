import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { PurchaseHistory } from "@/features/purchases/components/PurchaseHistory";
import type { PurchaseHistoryItem } from "@/types/purchase.types";

export default async function DeletedPurchasesPage() {
  const { supabase, userId } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("business_id")
    .eq("id", userId)
    .single();

  const businessId = profile?.business_id;

  const { data: deletedPurchases } = businessId
    ? await supabase
        .from("purchase_items")
        .select("*")
        .eq("business_id", businessId)
        .eq("is_deleted", true)
        .order("deleted_at", { ascending: false })
    : { data: null };

  const deletedItems = (deletedPurchases ?? []) as PurchaseHistoryItem[];

  const totalDeletedUnits = deletedItems.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  const totalDeletedValue = deletedItems.reduce(
    (sum, item) => sum + Number(item.total_cost),
    0,
  );

  return (
    <section className="space-y-5">
      <Link
        href="/dashboard/purchases"
        className="inline-flex rounded-xl border border-white/10 px-4 py-2 text-sm font-bold text-slate-200 transition hover:bg-white/10"
      >
        ← Back to Stock-In
      </Link>

      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 sm:p-6">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-red-300">
          Deleted Stock-In
        </p>

        <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
          Deleted Units
        </h1>

        <p className="mt-3 max-w-2xl leading-7 text-slate-300">
          These stock-in records were removed from active inventory but kept for
          audit history.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3">
            <p className="text-xs text-red-200">Total Deleted Units</p>
            <p className="mt-1 text-xl font-black text-red-300">
              {totalDeletedUnits}
            </p>
          </div>

          <div className="rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3">
            <p className="text-xs text-red-200">Deleted Stock-In Value</p>
            <p className="mt-1 text-xl font-black text-red-300">
              ₦{totalDeletedValue.toLocaleString("en-NG")}
            </p>
          </div>
        </div>
      </div>

      <PurchaseHistory
        purchases={deletedItems}
        title="Deleted Stock-In History"
        subtitle="Stock-in records removed from active inventory."
        showDeleteAction={false}
        deletedView
      />
    </section>
  );
}
