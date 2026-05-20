import { requireUser } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { supabase, userId } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, role, business_id")
    .eq("id", userId)
    .single();

  const { data: business } = profile?.business_id
    ? await supabase
        .from("businesses")
        .select("id, name, plan")
        .eq("id", profile.business_id)
        .single()
    : { data: null };

  return (
    <DashboardShell
      businessName={business?.name ?? "Business Workspace"}
      plan={business?.plan ?? "free"}
    >
      {children}
    </DashboardShell>
  );
}
