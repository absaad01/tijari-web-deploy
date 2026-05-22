import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#020617] px-4 pb-24 pt-32 text-white sm:px-6 lg:px-8">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#10B98122,transparent_35%),radial-gradient(circle_at_right,#3B82F622,transparent_30%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-size-[64px_64px] opacity-30" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <div className="mb-6 inline-flex rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-300">
            Built for African businesses
          </div>

          <h1 className="max-w-4xl text-4xl font-black tracking-tight text-[#F8FAFC] sm:text-6xl lg:text-7xl">
            Run your business with{" "}
            <span className="text-[#10B981]">clarity.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            Tijari helps small businesses track inventory, record sales,
            generate invoices, and understand profit — all from one simple
            dashboard.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10B981] px-6 py-4 text-sm font-bold text-[#020617] transition hover:bg-emerald-400"
            >
              Start Free <ArrowRight size={18} />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-4 text-sm font-bold text-white transition hover:bg-white/10"
            >
              See Features
            </a>
          </div>

          <div className="mt-8 flex flex-wrap gap-4 text-sm text-slate-400">
            {[
              "No setup fees",
              "Works on phone and laptop",
              "Cancel anytime",
            ].map((item) => (
              <span key={item} className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-[#10B981]" />
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 shadow-2xl backdrop-blur">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Today’s Sales</p>
                <p className="text-3xl font-black text-[#F8FAFC]">₦184,500</p>
              </div>
              <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-300">
                +12%
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                ["Inventory Worth", "₦3.4M"],
                ["Profit", "₦42,800"],
                ["Invoices", "28"],
                ["Low Stock", "6 items"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-[#020617]/50 p-4"
                >
                  <p className="text-xs text-slate-400">{label}</p>
                  <p className="mt-2 text-xl font-bold text-white">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-[#020617]/50 p-4">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-bold text-white">Revenue Trend</p>
                <p className="text-xs text-slate-400">This week</p>
              </div>
              <div className="flex h-28 items-end gap-2">
                {[35, 50, 42, 76, 60, 92, 80, 100, 75, 88, 68, 96].map(
                  (height, index) => (
                    <div
                      key={index}
                      className="flex-1 rounded-t-lg bg-[#10B981]"
                      style={{
                        height: `${height}%`,
                        opacity: 0.35 + index / 20,
                      }}
                    />
                  ),
                )}
              </div>
            </div>
          </div>

          <div className="absolute -bottom-6 -left-4 rounded-2xl border border-amber-400/30 bg-[#020617] p-4 shadow-xl">
            <p className="text-xs font-bold text-amber-300">Low Stock Alert</p>
            <p className="mt-1 text-sm text-white">USB-C Cable — 4 left</p>
          </div>
        </div>
      </div>
    </section>
  );
}
