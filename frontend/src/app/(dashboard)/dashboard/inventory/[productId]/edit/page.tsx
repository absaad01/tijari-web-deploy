import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { EditProductForm } from "@/features/inventory/components/EditProductForm";
import { RegisterUnitForm } from "@/features/inventory/components/RegisterUnitForm";
import { UnitsList } from "@/features/inventory/components/UnitsList";
import type { Product } from "@/types/product.types";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{
    productId: string;
  }>;
}) {
  const { productId } = await params;
  const { supabase } = await requireUser();

  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("id", productId)
    .eq("is_deleted", false)
    .single();

  if (!product) {
    notFound();
  }

  const { data: units } = await supabase
    .from("product_units")
    .select("id, imei1, imei2, status")
    .eq("product_id", productId)
    .order("created_at", { ascending: false });

  return (
    <section className="space-y-6">
      <Link
        href="/dashboard/inventory"
        className="inline-flex rounded-xl border border-white/10 px-4 py-2 text-sm font-bold text-slate-200 transition hover:bg-white/10"
      >
        ← Back to Inventory
      </Link>

      <EditProductForm product={product as Product} />

      <div className="grid gap-6 lg:grid-cols-2">
        <RegisterUnitForm
          productId={product.id}
          defaultCostPrice={Number(product.cost_price)}
        />
        <div>
          <h3 className="mb-3 font-black text-white">
            Registered units ({units?.length ?? 0})
          </h3>
          <UnitsList units={units ?? []} />
        </div>
      </div>
    </section>
  );
}
