"use client";

import { PlanButtons } from "./PlanButtons";

export type PendingUpgradeRequest = {
  logId: string;
  businessId: string;
  businessName: string;
  businessPhone: string | null;
  requestedPlan: string;
  currentPlan: string;
  alreadyResolved: boolean;
  createdAt: string;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function PendingUpgradeRequests({
  requests,
}: {
  requests: PendingUpgradeRequest[];
}) {
  if (requests.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        No upgrade requests logged yet.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {requests.map((request) => (
        <div
          key={request.logId}
          className={`rounded-2xl border p-4 ${
            request.alreadyResolved
              ? "border-white/10 bg-[#1E293B]/40 opacity-60"
              : "border-amber-400/30 bg-amber-400/5"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-black text-white">
                {request.businessName}
              </p>
              <p className="text-xs text-slate-500">
                {request.businessPhone ?? "No phone on file"} •{" "}
                {formatDate(request.createdAt)}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Requested <span className="font-bold">{request.requestedPlan}</span>
                {" — "}
                currently on{" "}
                <span className="font-bold">{request.currentPlan}</span>
                {request.alreadyResolved && " (already actioned)"}
              </p>
            </div>
          </div>

          <div className="mt-3">
            <PlanButtons
              businessId={request.businessId}
              currentPlan={request.currentPlan}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
