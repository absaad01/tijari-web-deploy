import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { pricingPlans } from "../data/landing-content";

export function PricingSection() {
  return (
    <section
      id="pricing"
      className="bg-[#F8FAFC] px-4 py-24 text-[#0F172A] sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
            Pricing
          </p>
          <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
            Simple pricing that grows with your business.
          </h2>
          <p className="mt-5 text-lg leading-8 text-slate-600">
            Start free, then upgrade when your business needs more capacity.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {pricingPlans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-3xl border p-6 shadow-sm ${
                plan.popular
                  ? "border-[#10B981] bg-[#020617] text-white shadow-2xl"
                  : "border-slate-200 bg-white text-[#0F172A]"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-6 rounded-full bg-[#10B981] px-4 py-2 text-xs font-black uppercase tracking-wide text-[#020617]">
                  Most Popular
                </div>
              )}

              <h3 className="text-2xl font-black">{plan.name}</h3>
              <p
                className={`mt-3 leading-7 ${
                  plan.popular ? "text-slate-300" : "text-slate-600"
                }`}
              >
                {plan.description}
              </p>

              <div className="mt-6 flex items-end gap-1">
                <span className="text-4xl font-black">{plan.price}</span>
                <span
                  className={plan.popular ? "text-slate-400" : "text-slate-500"}
                >
                  {plan.period}
                </span>
              </div>

              <ul className="mt-8 space-y-4">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <CheckCircle2
                      size={20}
                      className="mt-0.5 shrink-0 text-[#10B981]"
                    />
                    <span
                      className={
                        plan.popular ? "text-slate-200" : "text-slate-700"
                      }
                    >
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                href="/signup"
                className={`mt-8 inline-flex w-full justify-center rounded-xl px-5 py-4 text-sm font-black transition ${
                  plan.popular
                    ? "bg-[#10B981] text-[#020617] hover:bg-emerald-400"
                    : "bg-[#0F172A] text-white hover:bg-slate-800"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
