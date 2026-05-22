import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function FinalCTA() {
  return (
    <section className="bg-[#F8FAFC] px-4 py-24 text-[#0F172A] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-4xl bg-[#020617] p-8 text-center text-white shadow-2xl sm:p-14">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
            Get Started
          </p>
          <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
            Stop guessing. Start running your business with clarity.
          </h2>
          <p className="mt-5 text-lg leading-8 text-slate-300">
            Track products, sales, purchases, invoices, and profit from one
            modern dashboard.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10B981] px-6 py-4 text-sm font-black text-[#020617] hover:bg-emerald-400"
            >
              Create Free Account <ArrowRight size={18} />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-4 text-sm font-black text-white hover:bg-white/10"
            >
              Contact Sales
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
