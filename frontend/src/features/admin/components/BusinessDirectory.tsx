"use client";

import { useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import {
  adminGetBusinessDetailAction,
  type AdminBusinessSummary,
  type AdminBusinessDetail,
} from "@/app/admin/actions";
import { PlanButtons } from "./PlanButtons";
import { PLAN_LABELS } from "@/lib/subscription/plans";

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
  }).format(new Date(value));
}

function BusinessCard({ business }: { business: AdminBusinessSummary }) {
  const [expanded, setExpanded] = useState(false);
  const [detail, setDetail] = useState<AdminBusinessDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    if (expanded) {
      setExpanded(false);
      return;
    }

    setExpanded(true);

    // Cache once loaded — reopening a previously-viewed card shouldn't
    // refetch. A fresh plan change re-runs adminSetPlanAction's own
    // revalidatePath, so this only ever goes briefly stale within a
    // single open/close cycle, not across page loads.
    if (!detail) {
      setLoading(true);
      setError("");
      const result = await adminGetBusinessDetailAction(business.id);
      if ("error" in result) {
        setError(result.error);
      } else {
        setDetail(result);
      }
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#1E293B]/70 overflow-hidden">
      <button
        type="button"
        onClick={toggle}
        className="flex w-full items-center justify-between gap-3 p-4 text-left"
      >
        <div className="flex min-w-0 items-center gap-2">
          {business.hasUnresolvedRequest && (
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-amber-400"
              title="Has an unresolved upgrade request"
            />
          )}
          <div className="min-w-0">
            <p className="truncate font-black text-white">{business.name}</p>
            <p className="text-xs text-slate-500">
              {business.phone ?? "No phone on file"}
            </p>
          </div>
        </div>

        <ChevronDown
          size={18}
          className={`shrink-0 text-slate-500 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {expanded && (
        <div className="border-t border-white/10 p-4">
          {loading && (
            <p className="text-sm text-slate-500">Loading details...</p>
          )}

          {error && <p className="text-sm text-red-400">{error}</p>}

          {detail && (
            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-500">Owner</p>
                <p className="font-bold text-white">
                  {detail.ownerName ?? "Unknown"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Plan</p>
                  <p className="wrap-break-word font-bold text-white">
                    {PLAN_LABELS[detail.plan as keyof typeof PLAN_LABELS] ??
                      detail.plan}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Status</p>
                  <p className="wrap-break-word font-bold text-white">
                    {detail.status}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Products</p>
                  <p className="wrap-break-word font-bold text-white">
                    {detail.productLimit}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Sales/mo</p>
                  <p className="wrap-break-word font-bold text-white">
                    {detail.salesLimitPerMonth}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Trial started</p>
                  <p className="wrap-break-word font-bold text-white">
                    {formatDate(detail.trialStartedAt)}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Trial ends</p>
                  <p className="wrap-break-word font-bold text-white">
                    {formatDate(detail.trialEndsAt)}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Period start</p>
                  <p className="wrap-break-word font-bold text-white">
                    {formatDate(detail.currentPeriodStart)}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Period ends</p>
                  <p className="wrap-break-word font-bold text-white">
                    {formatDate(detail.currentPeriodEnd)}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs text-slate-500">Change plan</p>
                <PlanButtons
                  businessId={business.id}
                  currentPlan={detail.plan}
                />
              </div>

              <div>
                <p className="mb-2 text-xs text-slate-500">
                  Upgrade request history
                </p>
                {detail.upgradeRequests.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No requests logged.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {detail.upgradeRequests.map((request) => (
                      <li
                        key={request.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-slate-300">
                          Requested{" "}
                          <span className="font-bold">
                            {request.requestedPlan}
                          </span>{" "}
                          — {formatDate(request.createdAt)}
                        </span>
                        <span
                          className={
                            request.resolved
                              ? "text-xs text-slate-500"
                              : "text-xs font-bold text-amber-300"
                          }
                        >
                          {request.resolved ? "Actioned" : "Pending"}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function BusinessDirectory({
  initialBusinesses,
}: {
  initialBusinesses: AdminBusinessSummary[];
}) {
  const [query, setQuery] = useState("");

  const filtered = initialBusinesses.filter((business) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      business.name.toLowerCase().includes(q) ||
      business.phone?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div className="relative">
        <Search
          size={16}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
        />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filter by name or phone..."
          className="w-full rounded-xl border border-white/10 bg-[#1E293B]/70 py-3 pl-11 pr-4 text-white outline-none placeholder:text-slate-500 focus:border-[#10B981]"
        />
      </div>

      <div className="mt-4 space-y-3">
        {filtered.length === 0 && (
          <p className="text-sm text-slate-500">No matching businesses.</p>
        )}

        {filtered.map((business) => (
          <BusinessCard key={business.id} business={business} />
        ))}
      </div>
    </div>
  );
}
