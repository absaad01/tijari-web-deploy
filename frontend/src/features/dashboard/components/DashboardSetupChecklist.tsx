import Link from "next/link";

export type SetupChecklistItem = {
  id: string;
  title: string;
  description: string;
  href: string;
  cta: string;
  isComplete: boolean;
};

type DashboardSetupChecklistProps = {
  items: SetupChecklistItem[];
};

export function DashboardSetupChecklist({
  items,
}: DashboardSetupChecklistProps) {
  const completedCount = items.filter((item) => item.isComplete).length;
  const totalCount = items.length;
  const progress = Math.round((completedCount / totalCount) * 100);
  const isDone = completedCount === totalCount;

  if (isDone) {
    return null;
  }

  return (
    <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
            Getting Started
          </p>

          <h2 className="mt-3 text-2xl font-black text-white sm:text-3xl">
            Set up your Tijari workspace
          </h2>

          <p className="mt-2 max-w-2xl leading-7 text-slate-300">
            Follow these steps to start using Tijari properly for inventory,
            stock-in, sales, receipts, and daily records.
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-5 py-4">
          <p className="text-xs text-emerald-200">Setup Progress</p>
          <p className="mt-1 text-2xl font-black text-emerald-300">
            {completedCount}/{totalCount}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-3 flex items-center justify-between text-sm">
          <span className="text-slate-400">{progress}% complete</span>
          {isDone && (
            <span className="font-bold text-[#10B981]">Workspace ready</span>
          )}
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-[#020617]">
          <div
            className="h-full rounded-full bg-[#10B981] transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-6 grid gap-3 lg:grid-cols-2">
        {items.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className={`group rounded-2xl border p-4 transition hover:-translate-y-0.5 ${
              item.isComplete
                ? "border-emerald-400/20 bg-emerald-400/10"
                : "border-white/10 bg-[#020617]/70 hover:border-[#10B981]/30"
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-black ${
                  item.isComplete
                    ? "bg-[#10B981] text-[#020617]"
                    : "border border-white/10 text-slate-300"
                }`}
              >
                {item.isComplete ? "✓" : "•"}
              </div>

              <div className="min-w-0">
                <h3 className="font-black text-white">{item.title}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-400">
                  {item.description}
                </p>

                <p
                  className={`mt-3 text-sm font-black ${
                    item.isComplete
                      ? "text-emerald-300"
                      : "text-[#10B981] group-hover:text-emerald-300"
                  }`}
                >
                  {item.isComplete ? "Completed" : item.cta}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
