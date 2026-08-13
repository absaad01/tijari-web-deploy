type Unit = {
  id: string;
  imei1: string;
  imei2: string | null;
  status: "in_stock" | "sold";
};

export function UnitsList({ units }: { units: Unit[] }) {
  if (units.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/10 bg-[#020617]/40 p-5 text-center text-sm text-slate-400">
        No units registered yet. Add one with the form to enable
        scan-to-sell for this product.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#020617]/60">
      <div className="divide-y divide-white/10">
        {units.map((unit) => (
          <div
            key={unit.id}
            className="flex min-w-0 items-center justify-between gap-3 px-4 py-3"
          >
            <div className="min-w-0">
              <p className="truncate font-bold text-white">{unit.imei1}</p>
              {unit.imei2 && (
                <p className="truncate text-xs text-slate-500">
                  IMEI 2: {unit.imei2}
                </p>
              )}
            </div>

            <span
              className={`shrink-0 rounded-full border px-3 py-1 text-xs font-black ${
                unit.status === "in_stock"
                  ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                  : "border-slate-400/30 bg-slate-400/10 text-slate-300"
              }`}
            >
              {unit.status === "in_stock" ? "In stock" : "Sold"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
