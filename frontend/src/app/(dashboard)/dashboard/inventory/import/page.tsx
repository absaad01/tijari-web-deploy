import Link from "next/link";
import { ImportProductsForm } from "@/features/inventory/components/ImportProductsForm";

export default function ImportProductsPage() {
  return (
    <section className="space-y-5">
      <Link
        href="/dashboard/inventory"
        className="inline-flex rounded-xl border border-white/10 px-4 py-2 text-sm font-bold text-slate-200 transition hover:bg-white/10"
      >
        ← Back to Inventory
      </Link>

      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 sm:p-6">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
          Inventory Import
        </p>

        <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
          Import Products from CSV
        </h1>

        <p className="mt-3 max-w-2xl leading-7 text-slate-300">
          Add many products at once using a simple CSV file. This is useful for
          businesses with existing product lists.
        </p>
      </div>

      <ImportProductsForm />

      <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5">
        <h2 className="text-xl font-black text-white">Example CSV</h2>

        <pre className="mt-4 overflow-x-auto rounded-2xl bg-[#020617] p-4 text-sm leading-6 text-slate-300">
          {`name,sku,description,category,phone_type,ram_gb,rom_gb,quantity,cost_price,selling_price,low_stock_threshold
            Samsung Charger,SAM-CHG-001,Fast charger,other,,,,10,3500,5000,3
            Tecno T601,TEC-T601,Feature phone,phone,feature,,,5,8000,12000,2
            Infinix X680,INF-X680,Smartphone,phone,smartphone,4,64,3,45000,58000,2`}
        </pre>

        <p className="mt-3 text-xs leading-6 text-slate-500">
          category is &quot;phone&quot; or &quot;other&quot; (defaults to
          other if left blank). If category is phone, phone_type must be
          &quot;feature&quot; or &quot;smartphone&quot;. ram_gb and rom_gb are
          only required when phone_type is smartphone — leave them blank
          otherwise.
        </p>
      </div>
    </section>
  );
}
