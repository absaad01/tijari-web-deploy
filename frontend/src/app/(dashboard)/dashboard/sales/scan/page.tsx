import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { SellChooser } from "@/features/sales/components/SellChooser";
import type { SaleFormProduct } from "@/types/sales.types";

export default async function ScanToSellPage() {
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
        .gt("quantity", 0)
        .order("name", { ascending: true })
    : { data: null };

  const allProducts = (products ?? []) as SaleFormProduct[];
  const phoneProducts = allProducts.filter((p) => p.category === "phone");

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
            Sales
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
            Sell
          </h1>
          <p className="mt-2 max-w-xl leading-7 text-slate-300">
            Scan a phone to sell it with its IMEI on the receipt, or search
            your stock manually for anything else.
          </p>
        </div>

        <Link
          href="/dashboard/sales"
          className="inline-flex shrink-0 items-center rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-slate-200 transition hover:bg-white/10"
        >
          Sales history
        </Link>
      </div>

      <SellChooser allProducts={allProducts} phoneProducts={phoneProducts} />
    </section>
  );
}
