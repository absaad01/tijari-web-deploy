import { buildCsv, csvResponse } from "@/lib/csv";
import { getExportContext, getExportDate } from "@/services/export.service";

export async function GET() {
  const { supabase, businessId } = await getExportContext();

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      name,
      sku,
      description,
      category,
      phone_type,
      ram_gb,
      rom_gb,
      quantity,
      cost_price,
      selling_price,
      low_stock_threshold,
      is_deleted,
      created_at,
      updated_at
    `,
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  const headers = [
    "name",
    "sku",
    "description",
    "category",
    "phone_type",
    "ram_gb",
    "rom_gb",
    "quantity",
    "cost_price",
    "selling_price",
    "low_stock_threshold",
    "is_deleted",
    "created_at",
    "updated_at",
  ];

  const csv = buildCsv(headers, data ?? []);

  return csvResponse(csv, `tijari-products-${getExportDate()}.csv`);
}
