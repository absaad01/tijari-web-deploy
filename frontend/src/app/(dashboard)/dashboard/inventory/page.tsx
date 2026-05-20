import { requireUser } from "@/lib/auth";
import { CreateProductForm } from "@/app/features/inventory/components/CreateProductForm";
import { ProductTable } from "@/app/features/inventory/components/ProductTable";
import type { Product } from "@/types/product.types";

export default async function InventoryPage({
  searchParams,
}: {
  searchParams?: Promise<{
    q?: string;
  }>;
}) {
  const params = await searchParams;
  const query = params?.q?.trim() ?? "";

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

  let productsQuery = supabase
    .from("products")
    .select("*")
    .eq("is_deleted", false)
    .order("created_at", { ascending: false });

  if (query) {
    productsQuery = productsQuery.ilike("name", `%${query}%`);
  }

  const { data: products } = await productsQuery;

  const activeProducts = (products ?? []) as Product[];
  const productLimit = subscription?.product_limit ?? 25;

  return (
    <section className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-6">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
          Inventory
        </p>

        <div className="mt-4 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Products
            </h1>
            <p className="mt-3 max-w-2xl leading-7 text-slate-300">
              Add, manage, and track products in your business inventory.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#020617]/70 px-5 py-4">
            <p className="text-sm text-slate-400">Product Usage</p>
            <p className="mt-1 text-2xl font-black text-white">
              {activeProducts.length} / {productLimit}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <CreateProductForm />

        <div className="space-y-4">
          <form className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-4">
            <input
              name="q"
              defaultValue={query}
              placeholder="Search products..."
              className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-[#10B981]"
            />
          </form>

          <ProductTable products={activeProducts} />
        </div>
      </div>
    </section>
  );
}
