import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import type { ActivityLog } from "@/types/activity.types";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatMetadataValue(value: unknown) {
  if (value === null || value === undefined) return "—";

  if (typeof value === "object") {
    return JSON.stringify(value, null, 2);
  }

  return String(value);
}

export default async function ActivityDetailPage({
  params,
}: {
  params: Promise<{
    logId: string;
  }>;
}) {
  const { logId } = await params;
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

  const { data: log } = await supabase
    .from("activity_logs")
    .select("*")
    .eq("id", logId)
    .eq("business_id", businessId)
    .single();

  if (!log) {
    notFound();
  }

  const activity = log as ActivityLog;
  const metadataEntries = Object.entries(activity.metadata ?? {});

  return (
    <section className="space-y-5">
      <Link
        href="/dashboard/activity"
        className="inline-flex rounded-xl border border-white/10 px-4 py-2 text-sm font-bold text-slate-200 transition hover:bg-white/10"
      >
        ← Back to Activity
      </Link>

      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 sm:p-6">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
          Activity Details
        </p>

        <h1 className="mt-4 wrap-break-word text-3xl font-black tracking-tight sm:text-4xl">
          {activity.summary}
        </h1>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-[#020617]/70 p-4">
            <p className="text-xs text-slate-400">Action</p>
            <p className="mt-1 wrap-break-word font-black text-white">
              {activity.action}
            </p>
          </div>

          <div className="rounded-2xl bg-[#020617]/70 p-4">
            <p className="text-xs text-slate-400">Module</p>
            <p className="mt-1 wrap-break-word font-black text-white">
              {activity.entity_type}
            </p>
          </div>

          <div className="rounded-2xl bg-[#020617]/70 p-4">
            <p className="text-xs text-slate-400">User</p>
            <p className="mt-1 wrap-break-word font-black text-white">
              {activity.actor_name ?? "Unknown user"}
            </p>
          </div>

          <div className="rounded-2xl bg-[#020617]/70 p-4">
            <p className="text-xs text-slate-400">Date</p>
            <p className="mt-1 wrap-break-word font-black text-white">
              {formatDate(activity.created_at)}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5">
        <h2 className="text-xl font-black text-white">Recorded Details</h2>
        <p className="mt-2 text-sm text-slate-400">
          These are the stored details for this activity.
        </p>

        {metadataEntries.length === 0 ? (
          <p className="mt-5 rounded-2xl bg-[#020617]/70 p-4 text-slate-400">
            No extra details were recorded.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {metadataEntries.map(([key, value]) => (
              <div
                key={key}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#020617]/70"
              >
                <div className="border-b border-white/10 px-4 py-3">
                  <p className="font-black text-white">{key}</p>
                </div>

                <pre className="max-h-90 overflow-auto whitespace-pre-wrap wrap-break-word p-4 text-sm leading-6 text-slate-300">
                  {formatMetadataValue(value)}
                </pre>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
