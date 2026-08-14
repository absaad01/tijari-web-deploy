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

  // These two queries don't depend on each other — only on
  // profile.business_id — so they run in parallel instead of one
  // waiting for the other. This layout wraps every dashboard page, so
  // this round-trip happens on every navigation; halving it here saves
  // real, felt latency across the whole app.
  const [{ data: business }, { data: subscription }] = profile?.business_id
    ? await Promise.all([
        supabase
          .from("businesses")
          .select("id, name, plan")
          .eq("id", profile.business_id)
          .single(),
        supabase
          .from("subscriptions")
          .select("status, trial_ends_at, current_period_end")
          .eq("business_id", profile.business_id)
          .single(),
      ])
    : [{ data: null }, { data: null }];

  return (
    <DashboardShell
      businessName={business?.name ?? "Business Workspace"}
      plan={business?.plan ?? "starter"}
      trialInfo={{
        status: subscription?.status ?? null,
        trialEndsAt: subscription?.trial_ends_at ?? null,
        currentPeriodEnd: subscription?.current_period_end ?? null,
      }}
      feedbackUrl={process.env.NEXT_PUBLIC_BETA_FEEDBACK_URL ?? null}
    >
      {children}
    </DashboardShell>
  );
}
