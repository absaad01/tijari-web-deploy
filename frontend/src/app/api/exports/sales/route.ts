import { buildCsv, csvResponse } from "@/lib/csv";
import { getExportContext, getExportDate } from "@/services/export.service";

export async function GET() {
  const { supabase, businessId } = await getExportContext();

  const { data, error } = await supabase
    .from("sales")
    .select(
      `
      sale_number,
      payment_status,
      customer_name,
      customer_phone,
      total_amount,
      total_profit,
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
    "sale_number",
    "payment_status",
    "customer_name",
    "customer_phone",
    "total_amount",
    "total_profit",
    "is_deleted",
    "deleted_at",
    "created_at",
  ];

  const csv = buildCsv(headers, data ?? []);

  return csvResponse(csv, `tijari-sales-${getExportDate()}.csv`);
}
