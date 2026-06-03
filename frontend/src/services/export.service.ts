import "server-only";

import { requireUser } from "@/lib/auth";

export async function getExportContext() {
  const { supabase, userId } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("business_id")
    .eq("id", userId)
    .single();

  if (!profile?.business_id) {
    throw new Error("Business workspace not found.");
  }

  return {
    supabase,
    businessId: profile.business_id as string,
  };
}

export function getExportDate() {
  return new Date().toISOString().slice(0, 10);
}
