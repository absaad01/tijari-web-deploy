import { requireUser } from "@/lib/auth";
import { CreateProductForm } from "@/features/inventory/components/CreateProductForm";
import { InventoryProductList } from "@/features/inventory/components/InventoryProductList";
import type { Product } from "@/types/product.types";
import Link from "next/link";

export default async function InventoryPage() {
  const { supabase, userId } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("business_id")
    .eq("id", userId)
    .single();

  const businessId = profile?.business_id;

  const { data: subscription } = businessId
    ? await supabase
        .from("subscriptions")
        .select("product_limit")
        .eq("business_id", businessId)
        .single()
    : { data: null };

  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("is_deleted", false)
    .order("created_at", { ascending: false });

  const activeProducts = (products ?? []) as Product[];
  const productLimit = subscription?.product_limit ?? 25;

  return (
    <section className="space-y-5">
      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 sm:p-6">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
          Inventory
        </p>

        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Products
            </h1>
            <p className="mt-3 max-w-2xl leading-7 text-slate-300">
              Add, manage, and track products in your business inventory.
            </p>
          </div>

          <div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-white/10 bg-[#020617]/70 px-5 py-4 sm:min-w-70">
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                href="/dashboard/inventory/import"
                className="rounded-xl bg-[#10B981] px-4 py-3 text-center text-sm font-black text-[#020617] transition hover:bg-emerald-400"
              >
                Import Products
              </Link>
              <a
                href="/api/exports/products"
                className="rounded-xl border border-white/10 px-4 py-3 text-center text-sm font-black text-slate-200 transition hover:bg-white/10"
              >
                Export Products
              </a>
            </div>
            <div>
              <p className="text-sm text-slate-400">Product Usage</p>
              <p className="mt-1 text-2xl font-black text-white">
                {activeProducts.length} / {productLimit}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid min-w-0 gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
        <div className="min-w-0">
          <CreateProductForm />
        </div>

        <div className="min-w-0">
          <InventoryProductList products={activeProducts} />
        </div>
      </div>
    </section>
  );
}
