import Link from "next/link";
import { pricingPlans as basePricingPlans } from "../data/landing-content";

// Single source of truth: edit prices/features in data/landing-content.ts.
// (PricingSection and the FAQ both read from that file, so they can't drift apart again.)
const pricingPlans = basePricingPlans.map((plan) => ({
  ...plan,
  highlighted: plan.popular,
}));

export function PricingSection() {
  return (
    <section
      id="pricing"
      className="bg-[#020617] px-4 py-20 text-white sm:px-6"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#10B981]">
            Pricing
          </p>

          <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
            Simple plans for serious businesses
          </h2>

          <p className="mt-5 leading-8 text-slate-300">
            Start with a 14-day free trial. Choose a plan when you are ready to
            continue managing inventory, sales, receipts, and daily records with
            Tijari.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {pricingPlans.map((plan) => (
            <article
              key={plan.name}
              className={`relative rounded-3xl border p-6 transition hover:-translate-y-1 ${
                plan.highlighted
                  ? "border-[#10B981]/50 bg-[#10B981]/10 shadow-2xl shadow-emerald-500/10"
                  : "border-white/10 bg-[#1E293B]/70"
              }`}
            >
              {plan.highlighted && (
                <div className="absolute right-5 top-5 rounded-full bg-[#10B981] px-3 py-1 text-xs font-black text-[#020617]">
                  Recommended
                </div>
              )}

              <h3 className="text-2xl font-black text-white">{plan.name}</h3>

              <p className="mt-3 min-h-14 leading-7 text-slate-300">
                {plan.description}
              </p>

              <div className="mt-6 flex items-end gap-1">
                <p className="text-4xl font-black text-white">{plan.price}</p>
                <p className="pb-1 text-sm font-bold text-slate-400">
                  {plan.period}
                </p>
              </div>

              <p className="mt-2 text-sm font-bold text-[#10B981]">
                Includes 14-day free trial
              </p>

              <ul className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex gap-3 text-sm text-slate-300"
                  >
                    <span className="font-black text-[#10B981]">✓</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={plan.href}
                className={`mt-8 inline-flex w-full justify-center rounded-xl px-5 py-4 text-sm font-black transition ${
                  plan.highlighted
                    ? "bg-[#10B981] text-[#020617] hover:bg-emerald-400"
                    : "border border-white/10 text-slate-200 hover:bg-white/10"
                }`}
              >
                {plan.cta}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
