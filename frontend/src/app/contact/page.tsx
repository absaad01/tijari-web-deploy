import Link from "next/link";
import { Mail, ArrowLeft } from "lucide-react";

// TODO(Absaad): replace the email below with your real business address
// (and add a phone/WhatsApp number) once you have one you're monitoring.
const CONTACT_EMAIL = "hello@tijari.app";

export default function ContactPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#020617] px-4 py-16 text-white sm:px-6">
      <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#1E293B]/70 p-8 text-center sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#10B981]/10 text-[#10B981]">
          <Mail size={26} />
        </div>

        <h1 className="mt-6 text-2xl font-black tracking-tight sm:text-3xl">
          Talk to us
        </h1>

        <p className="mt-3 leading-7 text-slate-300">
          Questions about pricing, onboarding your shop, or anything else —
          reach out and we&apos;ll get back to you.
        </p>

        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-5 py-4 text-sm font-black text-[#020617] transition hover:bg-emerald-400"
        >
          Email {CONTACT_EMAIL}
        </a>

        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center gap-2 text-sm font-bold text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={16} /> Back to home
        </Link>
      </div>
    </main>
  );
}
