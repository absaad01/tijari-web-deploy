import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { LogoutButton } from "@/app/features/auth/components/LogoutButton";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { supabase, userId } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, role, business_id")
    .eq("id", userId)
    .single();

  const { data: business } = profile?.business_id
    ? await supabase
        .from("businesses")
        .select("id, name, plan")
        .eq("id", profile.business_id)
        .single()
    : { data: null };

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#020617]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#10B981] text-sm font-black text-[#020617]">
              TJ
            </div>

            <div>
              <p className="text-sm font-black leading-none">Tijari</p>
              <p className="mt-1 text-xs text-slate-400">
                {business?.name ?? "Business Workspace"}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-300 sm:inline-flex">
              {business?.plan ?? "free"}
            </span>

            <LogoutButton />
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[240px_1fr] lg:px-8">
        <aside className="hidden rounded-3xl border border-white/10 bg-[#1E293B]/70 p-4 lg:block">
          <nav className="space-y-2">
            {[
              ["Dashboard", "/dashboard"],
              ["Inventory", "/dashboard/inventory"],
              ["Sales", "/dashboard/sales"],
              ["Purchases", "/dashboard/purchases"],
              ["Invoices", "/dashboard/invoices"],
              ["Settings", "/dashboard/settings"],
            ].map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="block rounded-xl px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                {label}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
