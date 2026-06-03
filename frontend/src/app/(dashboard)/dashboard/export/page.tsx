const exportItems = [
  {
    title: "Products",
    description:
      "Download product names, SKU, prices, quantity, and stock status.",
    href: "/api/exports/products",
  },
  {
    title: "Sales",
    description:
      "Download sales records, customer details, revenue, and profit.",
    href: "/api/exports/sales",
  },
  {
    title: "Stock-In",
    description:
      "Download purchase and stock-in history, including deleted records.",
    href: "/api/exports/stock-in",
  },
  {
    title: "Activity Log",
    description: "Download daily action records for audit and accountability.",
    href: "/api/exports/activity",
  },
];

export default function ExportPage() {
  return (
    <section className="space-y-5">
      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 sm:p-6">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
          Export
        </p>

        <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
          Download Business Records
        </h1>

        <p className="mt-3 max-w-2xl leading-7 text-slate-300">
          Export your important Tijari records as CSV files for backup,
          reporting, or review.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {exportItems.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 transition hover:-translate-y-1 hover:border-[#10B981]/40"
          >
            <h2 className="text-xl font-black text-white">{item.title}</h2>

            <p className="mt-2 leading-7 text-slate-400">{item.description}</p>

            <p className="mt-5 inline-flex rounded-xl bg-[#10B981] px-4 py-3 text-sm font-black text-[#020617]">
              Download CSV
            </p>
          </a>
        ))}
      </div>
    </section>
  );
}
