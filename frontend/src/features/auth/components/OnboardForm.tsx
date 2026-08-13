"use client";

import { useActionState } from "react";
import {
  completeOnboardingAction,
  type AuthActionState,
} from "@/app/(auth)/actions";

const initialState: AuthActionState = {};

export function OnboardForm({ next }: { next: string }) {
  const [state, formAction, isPending] = useActionState(
    completeOnboardingAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="next" value={next} />

      {state.error && (
        <div className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {state.error}
        </div>
      )}

      <div>
        <label
          htmlFor="businessName"
          className="mb-2 block text-sm font-bold text-slate-200"
        >
          Business name
        </label>
        <input
          id="businessName"
          name="businessName"
          type="text"
          required
          className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-[#10B981]"
          placeholder="e.g. Danlami Phones & Accessories"
        />
      </div>

      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-sm font-bold text-slate-200"
        >
          Phone number{" "}
          <span className="font-normal text-slate-500">(optional)</span>
        </label>
        <input
          id="phone"
          name="phone"
          type="text"
          className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-[#10B981]"
          placeholder="08012345678"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-xl bg-[#10B981] px-5 py-4 text-sm font-black text-[#020617] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Setting up..." : "Continue to dashboard"}
      </button>
    </form>
  );
}
