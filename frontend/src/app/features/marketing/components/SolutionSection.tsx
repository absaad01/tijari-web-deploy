import { CheckCircle2 } from "lucide-react";

const checks = [
  "Stock updates automatically after every sale",
  "Record purchases and stock-in easily",
  "Generate clean invoices and receipts",
  "Track revenue and profit from your dashboard",
  "Get low-stock warnings before products run out",
  "Use Tijari from your phone, tablet, or laptop",
];

export function SolutionSection() {
  return (
    <section className="bg-[#020617] px-4 py-24 text-white sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
            The Solution
          </p>
          <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
            One simple platform for daily business control.
          </h2>
          <p className="mt-5 text-lg leading-8 text-slate-300">
            Tijari gives business owners a clear view of inventory, sales,
            purchases, invoices, and profit — so they can make better decisions
            every day.
          </p>

          <div className="mt-8 space-y-4">
            {checks.map((check) => (
              <div key={check} className="flex items-start gap-3">
                <CheckCircle2 className="mt-1 text-[#10B981]" size={20} />
                <p className="text-slate-300">{check}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#1E293B] p-5 shadow-2xl">
          <div className="mb-5 flex items-center justify-between">
            <p className="font-bold">Live Inventory</p>
            <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-300">
              Live
            </span>
          </div>

          <div className="space-y-3">
            {[
              ["Samsung A55 Back Cover", "42 units", "good"],
              ["Tecno Spark Charger", "7 units", "warning"],
              ["iPhone 15 Tempered Glass", "28 units", "good"],
              ["USB-C Cable", "4 units", "warning"],
              ["Wireless Earbuds", "18 units", "good"],
            ].map(([name, qty, status]) => (
              <div
                key={name}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#020617]/50 p-4"
              >
                <div>
                  <p className="font-semibold text-white">{name}</p>
                  <p className="text-sm text-slate-400">SKU auto-generated</p>
                </div>
                <p
                  className={
                    status === "warning"
                      ? "font-bold text-[#F59E0B]"
                      : "font-bold text-[#10B981]"
                  }
                >
                  {qty}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
