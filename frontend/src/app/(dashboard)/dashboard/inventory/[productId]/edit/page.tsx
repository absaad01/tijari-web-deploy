import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { EditProductForm } from "@/app/features/inventory/components/EditProductForm";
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

  return (
    <section className="space-y-6">
      <Link
        href="/dashboard/inventory"
        className="inline-flex rounded-xl border border-white/10 px-4 py-2 text-sm font-bold text-slate-200 transition hover:bg-white/10"
      >
        ← Back to Inventory
      </Link>

      <EditProductForm product={product as Product} />
    </section>
  );
}
