import Link from "next/link";
import { ScanToSellClient } from "@/features/sales/components/ScanToSellClient";

export default function ScanToSellPage() {
  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
            Sales
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
            Scan to sell
          </h1>
          <p className="mt-2 max-w-xl leading-7 text-slate-300">
            Scan a phone&apos;s IMEI to sell that exact unit and remove it
            from stock. For accessories or anything not IMEI-tracked, use a
            regular sale instead.
          </p>
        </div>

        <Link
          href="/dashboard/sales"
          className="inline-flex shrink-0 items-center rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-slate-200 transition hover:bg-white/10"
        >
          Regular sale
        </Link>
      </div>

      <ScanToSellClient />
    </section>
  );
}
