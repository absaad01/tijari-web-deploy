import "server-only";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

type LogActivityParams = {
  businessId: string;
  actorId: string;
  actorName?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  entityLabel?: string | null;
  summary: string;
  metadata?: Record<string, unknown>;
};

export async function getActivityContext() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    redirect("/login");
  }

  const userId = data.claims.sub as string;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("business_id, full_name")
    .eq("id", userId)
    .single();

  if (profileError || !profile?.business_id) {
    throw new Error("Business workspace not found.");
  }

  return {
    supabase,
    userId,
    businessId: profile.business_id as string,
    actorName: profile.full_name ?? "Unknown user",
  };
}

export async function logActivity({
  businessId,
  actorId,
  actorName,
  action,
  entityType,
  entityId = null,
  entityLabel = null,
  summary,
  metadata = {},
}: LogActivityParams) {
  try {
    const adminSupabase = createAdminClient();

    const { error } = await adminSupabase.from("activity_logs").insert({
      business_id: businessId,
      actor_id: actorId,
      actor_name: actorName ?? "Unknown user",
      action,
      entity_type: entityType,
      entity_id: entityId,
      entity_label: entityLabel,
      summary,
      metadata,
    });

    if (error) {
      console.error("Activity log failed:", error.message);
    }
  } catch (error) {
    console.error("Activity log failed:", error);
  }
}
