import { buildCsv, csvResponse } from "@/lib/csv";
import { getExportContext, getExportDate } from "@/services/export.service";

export async function GET() {
  const { supabase, businessId } = await getExportContext();

  const { data, error } = await supabase
    .from("activity_logs")
    .select(
      `
      actor_name,
      action,
      entity_type,
      entity_label,
      summary,
      metadata,
      created_at
    `,
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  const headers = [
    "actor_name",
    "action",
    "entity_type",
    "entity_label",
    "summary",
    "metadata",
    "created_at",
  ];

  const csv = buildCsv(headers, data ?? []);

  return csvResponse(csv, `tijari-activity-${getExportDate()}.csv`);
}
