import type { ActivityLog } from "@/types/activity.types";
import Link from "next/link";

type ActivityLogListProps = {
  logs: ActivityLog[];
};

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    timeStyle: "short",
  }).format(new Date(value));
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "full",
  }).format(new Date(value));
}

function getActionTone(action: string) {
  if (action.includes("deleted") || action.includes("voided")) {
    return "border-red-400/30 bg-red-400/10 text-red-300";
  }

  if (action.includes("updated") || action.includes("changed")) {
    return "border-blue-400/30 bg-blue-400/10 text-blue-300";
  }

  if (action.includes("created") || action.includes("recorded")) {
    return "border-emerald-400/30 bg-emerald-400/10 text-emerald-300";
  }

  return "border-white/10 bg-white/10 text-slate-300";
}

function groupLogsByDate(logs: ActivityLog[]) {
  return logs.reduce<Record<string, ActivityLog[]>>((groups, log) => {
    const key = new Date(log.created_at).toDateString();

    if (!groups[key]) {
      groups[key] = [];
    }

    groups[key].push(log);
    return groups;
  }, {});
}

export function ActivityLogList({ logs }: ActivityLogListProps) {
  if (logs.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-white/10 bg-[#1E293B]/50 p-8 text-center">
        <h2 className="text-xl font-black text-white">No activity yet</h2>
        <p className="mt-2 text-slate-400">
          Important business changes will appear here.
        </p>
      </div>
    );
  }

  const groupedLogs = groupLogsByDate(logs);

  return (
    <div className="space-y-5">
      {Object.entries(groupedLogs).map(([dateKey, dayLogs]) => (
        <section
          key={dateKey}
          className="overflow-hidden rounded-3xl border border-white/10 bg-[#1E293B]/70"
        >
          <div className="border-b border-white/10 bg-[#020617]/60 p-4">
            <h2 className="font-black text-white">
              {formatDate(dayLogs[0].created_at)}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {dayLogs.length} recorded action{dayLogs.length > 1 ? "s" : ""}
            </p>
          </div>

          <div className="divide-y divide-white/10">
            {dayLogs.map((log) => (
              <Link
                key={log.id}
                href={`/dashboard/activity/${log.id}`}
                className="grid gap-3 p-4 transition hover:bg-white/5 sm:grid-cols-[120px_1fr_auto] sm:items-start"
              >
                <p className="text-sm font-bold text-slate-400">
                  {formatTime(log.created_at)}
                </p>

                <div className="min-w-0">
                  <p className="wrap-break-word font-black text-white">
                    {log.summary}
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    By{" "}
                    <span className="font-bold text-slate-200">
                      {log.actor_name ?? "Unknown user"}
                    </span>
                    {log.entity_label ? ` • ${log.entity_label}` : ""}
                  </p>
                </div>

                <span
                  className={`w-fit rounded-full border px-3 py-1 text-xs font-black ${getActionTone(
                    log.action,
                  )}`}
                >
                  {log.action.replace(".", " ")}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
