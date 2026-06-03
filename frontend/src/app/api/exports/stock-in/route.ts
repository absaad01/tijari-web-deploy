import { buildCsv, csvResponse } from "@/lib/csv";
import { getExportContext, getExportDate } from "@/services/export.service";

export async function GET() {
  const { supabase, businessId } = await getExportContext();

  const { data, error } = await supabase
    .from("purchase_items")
    .select(
      `
      product_name,
      product_sku,
      quantity,
      cost_price,
      total_cost,
      is_deleted,
      deleted_at,
      created_at
    `,
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  const headers = [
    "product_name",
    "product_sku",
    "quantity",
    "cost_price",
    "total_cost",
    "is_deleted",
    "deleted_at",
    "created_at",
  ];

  const csv = buildCsv(headers, data ?? []);

  return csvResponse(csv, `tijari-stock-in-${getExportDate()}.csv`);
}
