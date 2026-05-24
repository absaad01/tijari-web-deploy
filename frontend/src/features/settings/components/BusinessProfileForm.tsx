"use client";

import { useActionState } from "react";
import {
  updateBusinessProfileAction,
  type SettingsActionState,
} from "@/app/(dashboard)/dashboard/settings/actions";

type BusinessProfileFormProps = {
  profile: {
    full_name: string;
    phone: string | null;
  };
  business: {
    name: string;
    phone: string | null;
    address: string | null;
  };
};

const initialState: SettingsActionState = {};

export function BusinessProfileForm({
  profile,
  business,
}: BusinessProfileFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateBusinessProfileAction,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5"
    >
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
          Business Profile
        </p>
        <h2 className="mt-3 text-2xl font-black text-white">
          Business Details
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          These details appear across your workspace and customer receipts.
        </p>
      </div>

      {state.error && (
        <div className="mt-5 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {state.error}
        </div>
      )}

      {state.message && (
        <div className="mt-5 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
          {state.message}
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Owner full name
          </label>
          <input
            name="full_name"
            defaultValue={profile.full_name}
            required
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Business name
          </label>
          <input
            name="business_name"
            defaultValue={business.name}
            required
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none focus:border-[#10B981]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Business phone
          </label>
          <input
            name="business_phone"
            type="tel"
            defaultValue={business.phone ?? profile.phone ?? ""}
            placeholder="08012345678"
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-[#10B981]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-200">
            Business address
          </label>
          <input
            name="business_address"
            defaultValue={business.address ?? ""}
            placeholder="Shop address"
            className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-[#10B981]"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-6 w-full rounded-xl bg-[#10B981] px-5 py-4 text-sm font-black text-[#020617] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {isPending ? "Saving..." : "Save Business Details"}
      </button>
    </form>
  );
}
