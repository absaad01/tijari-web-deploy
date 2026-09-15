"use client";

import { useState, useTransition } from "react";
import { adminSetPlanAction } from "@/app/admin/actions";
import { PLAN_LABELS } from "@/lib/subscription/plans";

const plans = ["starter", "pro", "business"] as const;

export function PlanButtons({
  businessId,
  currentPlan,
}: {
  businessId: string;
  currentPlan: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [pendingPlan, setPendingPlan] = useState<string | null>(null);
  const [error, setError] = useState("");

  function handleClick(plan: (typeof plans)[number]) {
    setPendingPlan(plan);
    setError("");

    startTransition(async () => {
      const result = await adminSetPlanAction(businessId, plan);
      if (result.error) setError(result.error);
      setPendingPlan(null);
    });
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {plans.map((plan) => (
          <button
            key={plan}
            type="button"
            onClick={() => handleClick(plan)}
            disabled={isPending || plan === currentPlan}
            className={`rounded-lg border px-3 py-1.5 text-xs font-black transition disabled:cursor-not-allowed ${
              plan === currentPlan
                ? "border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]"
                : "border-white/10 text-slate-300 hover:bg-white/10 disabled:opacity-50"
            }`}
          >
            {isPending && pendingPlan === plan
              ? "Setting..."
              : plan === currentPlan
                ? `${PLAN_LABELS[plan]} (current)`
                : `Set ${PLAN_LABELS[plan]}`}
          </button>
        ))}
      </div>

      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </div>
  );
}
