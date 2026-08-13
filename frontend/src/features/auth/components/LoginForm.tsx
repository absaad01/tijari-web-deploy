"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  signInAction,
  signInWithGoogleAction,
  type AuthActionState,
} from "@/app/(auth)/actions";
import { GoogleButton } from "./GoogleButton";

const initialState: AuthActionState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    signInAction,
    initialState
  );

  return (
    <div className="space-y-5">
      <form action={signInWithGoogleAction}>
        <GoogleButton label="Continue with Google" />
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
          htmlFor="identifier"
          className="mb-2 block text-sm font-bold text-slate-200"
        >
          Email address or phone number
        </label>
        <input
          id="identifier"
          name="identifier"
          type="text"
          autoComplete="username"
          required
          className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-[#10B981]"
          placeholder="you@example.com or 08012345678"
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
          autoComplete="current-password"
          required
          className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-[#10B981]"
          placeholder="Enter your password"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-xl bg-[#10B981] px-5 py-4 text-sm font-black text-[#020617] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Logging in..." : "Log in"}
      </button>

      <p className="text-center text-sm text-slate-400">
        New to Tijari?{" "}
        <Link href="/signup" className="font-bold text-[#10B981]">
          Create an account
        </Link>
      </p>
      </form>
    </div>
  );
}