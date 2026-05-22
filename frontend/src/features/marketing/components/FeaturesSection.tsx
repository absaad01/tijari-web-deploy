import { featureCards } from "../data/landing-content";

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="bg-[#020617] px-4 py-24 text-white sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
            Features
          </p>
          <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
            Everything you need to manage daily operations.
          </h2>
          <p className="mt-5 text-lg leading-8 text-slate-300">
            Simple tools for inventory, sales, purchases, invoices, and business
            performance.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featureCards.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="rounded-3xl border border-white/10 bg-[#1E293B] p-6 transition hover:-translate-y-1 hover:border-emerald-400/40"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/10 text-[#10B981]">
                  <Icon size={22} />
                </div>
                <h3 className="text-lg font-black">{feature.title}</h3>
                <p className="mt-3 leading-7 text-slate-300">{feature.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
