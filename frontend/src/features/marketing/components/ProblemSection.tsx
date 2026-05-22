import { problemCards } from "../data/landing-content";

export function ProblemSection() {
  return (
    <section className="bg-[#F8FAFC] px-4 py-24 text-[#0F172A] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#F59E0B]">
            The Problem
          </p>
          <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
            Most small businesses are growing with broken systems.
          </h2>
          <p className="mt-5 text-lg leading-8 text-slate-600">
            Many business owners still depend on notebooks, memory, WhatsApp
            messages, and scattered spreadsheets to manage daily operations.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {problemCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-[#F59E0B]">
                  <Icon size={22} />
                </div>
                <h3 className="text-lg font-black">{card.title}</h3>
                <p className="mt-3 leading-7 text-slate-600">{card.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
