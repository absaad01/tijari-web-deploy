"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOutAction } from "@/app/(auth)/actions";

type DashboardShellProps = {
  businessName: string;
  plan: string;
  children: React.ReactNode;
};

const navItems = [
  ["Dashboard", "/dashboard"],
  ["Inventory", "/dashboard/inventory"],
  ["Sales", "/dashboard/sales"],
  ["Purchases", "/dashboard/purchases"],
  ["Invoices", "/dashboard/invoices"],
  ["Activity", "/dashboard/activity"],
  ["Settings", "/dashboard/settings"],
];

export function DashboardShell({
  businessName,
  plan,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function closeSidebar() {
    setSidebarOpen(false);
  }

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#020617]/95 backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-white transition hover:bg-white/10 lg:hidden"
              aria-label="Open dashboard menu"
            >
              <Menu size={22} />
            </button>

            <Link href="/dashboard" className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#10B981] text-sm font-black text-[#020617]">
                TJ
              </div>

              <div className="min-w-0">
                <p className="text-sm font-black leading-none">Tijari</p>
                <p className="mt-1 max-w-45 truncate text-xs text-slate-400 sm:max-w-65">
                  {businessName}
                </p>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-300">
              {plan}
            </span>

            <form action={signOutAction} className="hidden sm:block">
              <button
                type="submit"
                className="rounded-xl border border-white/10 px-4 py-2 text-sm font-bold text-slate-200 transition hover:bg-white/10 hover:text-white"
              >
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>

      {sidebarOpen && (
        <div className="fixed inset-0 z-70 lg:hidden">
          <button
            type="button"
            aria-label="Close dashboard menu overlay"
            onClick={closeSidebar}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <aside className="absolute left-0 top-0 h-full w-[82%] max-w-[320px] border-r border-white/10 bg-[#020617] shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <Link
                href="/dashboard"
                onClick={closeSidebar}
                className="flex items-center gap-3"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#10B981] text-sm font-black text-[#020617]">
                  TJ
                </div>

                <div>
                  <p className="text-sm font-black leading-none">Tijari</p>
                  <p className="mt-1 max-w-45 truncate text-xs text-slate-400">
                    {businessName}
                  </p>
                </div>
              </Link>

              <button
                type="button"
                onClick={closeSidebar}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-white"
                aria-label="Close dashboard menu"
              >
                <X size={22} />
              </button>
            </div>

            <nav className="space-y-2 p-4">
              {navItems.map(([label, href]) => {
                const isActive = pathname === href;

                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={closeSidebar}
                    className={`block rounded-2xl px-4 py-4 text-sm font-bold transition ${
                      isActive
                        ? "bg-[#10B981] text-[#020617]"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>

            <div className="absolute bottom-0 left-0 right-0 border-t border-white/10 p-4">
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="w-full rounded-2xl border border-white/10 px-4 py-4 text-sm font-black text-slate-200 transition hover:bg-white/10"
                >
                  Log out
                </button>
              </form>
            </div>
          </aside>
        </div>
      )}

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-5 sm:px-6 lg:grid-cols-[240px_1fr] lg:px-8">
        <aside className="sticky top-20 hidden h-[calc(100vh-6rem)] rounded-3xl border border-white/10 bg-[#1E293B]/70 p-4 lg:block">
          <nav className="space-y-2">
            {navItems.map(([label, href]) => {
              const isActive = pathname === href;

              return (
                <Link
                  key={href}
                  href={href}
                  className={`block rounded-xl px-4 py-3 text-sm font-bold transition ${
                    isActive
                      ? "bg-[#10B981] text-[#020617]"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 pb-10">{children}</main>
      </div>
    </div>
  );
}
