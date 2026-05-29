import { requireUser } from "@/lib/auth";
import { ActivityLogList } from "@/features/activity/components/ActivityLogList";
import type { ActivityLog } from "@/types/activity.types";

export default async function ActivityPage() {
  const { supabase, userId } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("business_id")
    .eq("id", userId)
    .single();

  const businessId = profile?.business_id;

  const { data: logs } = businessId
    ? await supabase
        .from("activity_logs")
        .select("*")
        .eq("business_id", businessId)
        .order("created_at", { ascending: false })
        .limit(150)
    : { data: null };

  const activityLogs = (logs ?? []) as ActivityLog[];

  const todayCount = activityLogs.filter((log) => {
    const logDate = new Date(log.created_at);
    const today = new Date();

    return (
      logDate.getFullYear() === today.getFullYear() &&
      logDate.getMonth() === today.getMonth() &&
      logDate.getDate() === today.getDate()
    );
  }).length;

  return (
    <section className="space-y-5">
      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 sm:p-6">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
          Activity Log
        </p>

        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Daily Business Records
            </h1>

            <p className="mt-3 max-w-2xl leading-7 text-slate-300">
              Track important changes in your business, including product edits,
              stock-in records, deleted stock, sales, voided sales, and settings
              updates.
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-5 py-4">
            <p className="text-xs text-emerald-200">Today’s Actions</p>
            <p className="mt-1 text-2xl font-black text-emerald-300">
              {todayCount}
            </p>
          </div>
        </div>
      </div>

      <ActivityLogList logs={activityLogs} />
    </section>
  );
}
