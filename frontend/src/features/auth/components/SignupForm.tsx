"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  signUpAction,
  signInWithGoogleAction,
  type AuthActionState,
} from "@/app/(auth)/actions";
import { GoogleButton } from "./GoogleButton";

const initialState: AuthActionState = {};

export function SignupForm() {
  const [state, formAction, isPending] = useActionState(
    signUpAction,
    initialState
  );

  return (
    <div className="space-y-5">
      <form action={signInWithGoogleAction}>
        <GoogleButton label="Sign up with Google" />
      </form>

      <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wide text-slate-500">
        <span className="h-px flex-1 bg-white/10" />
        or
        <span className="h-px flex-1 bg-white/10" />
      </div>

      <form action={formAction} className="space-y-5">
      {state.error && (
        <div className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {state.error}
        </div>
      )}

      {state.message && (
        <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
          {state.message}
        </div>
      )}

      <div>
        <label
          htmlFor="fullName"
          className="mb-2 block text-sm font-bold text-slate-200"
        >
          Full name
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-[#10B981]"
          placeholder="Abubakar Sadiq"
        />
      </div>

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
          placeholder="Sadiq Phones & Accessories"
        />
      </div>

      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-sm font-bold text-slate-200"
        >
          Phone number
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-[#10B981]"
          placeholder="08012345678"
        />
        <p className="mt-2 text-xs text-slate-500">
          You can later use this number to log in.
        </p>
      </div>

      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-bold text-slate-200"
        >
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-[#10B981]"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-bold text-slate-200"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-[#10B981]"
          placeholder="At least 8 characters"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-xl bg-[#10B981] px-5 py-4 text-sm font-black text-[#020617] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Creating account..." : "Create account"}
      </button>

      <p className="text-center text-sm text-slate-400">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-[#10B981]">
          Log in
        </Link>
      </p>
      </form>
    </div>
  );
}