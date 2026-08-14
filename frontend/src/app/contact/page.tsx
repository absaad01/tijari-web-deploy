import Link from "next/link";
import { MessageCircle, ArrowLeft } from "lucide-react";

const WHATSAPP_LINK = "https://wa.me/2348080031809";

export default function ContactPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#020617] px-4 py-16 text-white sm:px-6">
      <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#1E293B]/70 p-8 text-center sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#10B981]/10 text-[#10B981]">
          <MessageCircle size={26} />
        </div>

        <h1 className="mt-6 text-2xl font-black tracking-tight sm:text-3xl">
          Talk to us
        </h1>

        <p className="mt-3 leading-7 text-slate-300">
          Questions about pricing, onboarding your shop, or anything else —
          message us on WhatsApp and we&apos;ll get back to you.
        </p>

        <a
          href={WHATSAPP_LINK}
          target="_blank"
          rel="noreferrer"
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-5 py-4 text-sm font-black text-[#020617] transition hover:bg-emerald-400"
        >
          Chat on WhatsApp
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
