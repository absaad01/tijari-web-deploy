"use client";

import { useState, useTransition } from "react";
import { X } from "lucide-react";
import { requestUpgradeAction } from "@/app/(dashboard)/dashboard/settings/actions";
import { PLAN_LABELS, PLAN_PRICES } from "@/lib/subscription/plans";

// TODO(Absaad): this is your real WhatsApp number — update it here if it
// ever changes. Formatted for wa.me as 234 + the number without the
// leading 0.
const OWNER_WHATSAPP_NUMBER = "2348080031809";

const plans = ["starter", "pro", "business"] as const;

export function RequestUpgradeButton({
  currentPlan,
}: {
  currentPlan: string;
}) {
  const [open, setOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<
    (typeof plans)[number] | null
  >(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function submit(plan: (typeof plans)[number]) {
    setSelectedPlan(plan);
    setError("");

    startTransition(async () => {
      const result = await requestUpgradeAction(plan);

      if (result.error) {
        setError(result.error);
        return;
      }

      const message = `Hi Absaad, I'd like to upgrade ${
        result.businessName ?? "my business"
      } on Tijari to the ${PLAN_LABELS[plan]} plan (${PLAN_PRICES[plan]}/month).`;

      window.open(
        `https://wa.me/${OWNER_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
        "_blank",
      );

      setOpen(false);
      setSelectedPlan(null);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-5 inline-flex w-full justify-center rounded-xl bg-[#10B981] px-5 py-4 text-sm font-black text-[#020617] transition hover:bg-emerald-400"
      >
        Request Upgrade
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#1E293B] p-5">
            <div className="flex items-center justify-between">
              <p className="font-black text-white">Which plan?</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="text-slate-400 transition hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-2 text-sm text-slate-400">
              We&apos;ll log your request and open WhatsApp so Absaad can
              activate it — payment automation is coming later.
            </p>

            {error && (
              <p className="mt-3 rounded-xl border border-red-400/30 bg-red-400/10 px-3 py-2 text-sm text-red-200">
                {error}
              </p>
            )}

            <div className="mt-4 space-y-2">
              {plans.map((plan) => (
                <button
                  key={plan}
                  type="button"
                  onClick={() => submit(plan)}
                  disabled={isPending || plan === currentPlan}
                  className="flex w-full items-center justify-between rounded-xl border border-white/10 px-4 py-3 text-left transition hover:border-[#10B981]/40 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span className="font-bold text-white">
                    {PLAN_LABELS[plan]}
                    {plan === currentPlan && (
                      <span className="ml-2 text-xs font-normal text-slate-500">
                        (current)
                      </span>
                    )}
                  </span>
                  <span className="text-sm text-[#10B981]">
                    {isPending && selectedPlan === plan
                      ? "Requesting..."
                      : `${PLAN_PRICES[plan]}/mo`}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
