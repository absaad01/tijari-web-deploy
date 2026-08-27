import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { ReceiptActions } from "@/features/invoices/components/ReceiptActions";
import { ReceiptDocument } from "@/features/invoices/components/ReceiptDocument";
import type {
  ReceiptBusiness,
  ReceiptSale,
  ReceiptSaleItem,
} from "@/types/receipt.types";

export default async function SaleReceiptPage({
  params,
}: {
  params: Promise<{
    saleId: string;
  }>;
}) {
  const { saleId } = await params;
  const { supabase, userId } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("business_id")
    .eq("id", userId)
    .single();

  const businessId = profile?.business_id;

  if (!businessId) {
    notFound();
  }

  const { data: business } = await supabase
    .from("businesses")
    .select("id, name, phone, address, logo_url")
    .eq("id", businessId)
    .single();

  const { data: sale } = await supabase
    .from("sales")
    .select(
      `
      id,
      business_id,
      sale_number,
      payment_status,
      customer_name,
      customer_phone,
      total_amount,
      is_deleted,
      deleted_at,
      created_at
    `,
    )
    .eq("id", saleId)
    .eq("business_id", businessId)
    .single();

  const { data: items } = await supabase
    .from("sale_items")
    .select(
      `
      id,
      sale_id,
      product_name,
      product_sku,
      quantity,
      selling_price,
      total_amount,
      imei1,
      imei2,
      imei3,
      colour
    `,
    )
    .eq("sale_id", saleId)
    .eq("business_id", businessId)
    .order("created_at", { ascending: true });

  if (!business || !sale || !items) {
    notFound();
  }

  return (
    <section className="space-y-5">
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/dashboard/sales"
          className="inline-flex rounded-xl border border-white/10 px-4 py-2 text-sm font-bold text-slate-200 transition hover:bg-white/10"
        >
          ← Back to Sales
        </Link>

        <ReceiptActions
          saleNumber={sale.sale_number}
          amount={Number(sale.total_amount)}
          customerPhone={sale.customer_phone}
          businessName={business.name}
          documentType={sale.payment_status === "paid" ? "receipt" : "invoice"}
        />
      </div>

      <ReceiptDocument
        sale={sale as ReceiptSale}
        items={items as ReceiptSaleItem[]}
        business={business as ReceiptBusiness}
      />
    </section>
  );
}
