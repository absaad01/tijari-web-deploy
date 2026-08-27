"use client";

import Link from "next/link";
import { Menu, X, LayoutDashboard, Package, ScanLine, ShoppingCart } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOutAction } from "@/app/(auth)/actions";
import { InstallPrompt } from "./InstallPrompt";

type TrialInfo = {
  status: string | null;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
};

type DashboardShellProps = {
  businessName: string;
  plan: string;
  logoUrl?: string | null;
  trialInfo?: TrialInfo;
  feedbackUrl?: string | null;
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

// The persistent bottom tab bar on mobile. Kept short on purpose — this
// is meant to stop people reaching for the hamburger for the four
// things they do constantly. Everything else stays behind "More",
// which opens the same full menu as the hamburger always has.
const bottomTabItems = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "Inventory", href: "/dashboard/inventory", icon: Package },
  { label: "Sell", href: "/dashboard/sales/scan", icon: ScanLine },
  { label: "Sales", href: "/dashboard/sales", icon: ShoppingCart },
];

function getDaysLeft(value?: string | null) {
  if (!value) return null;

  const diff = new Date(value).getTime() - Date.now();

  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

function capitalizePlan(plan: string) {
  return plan.charAt(0).toUpperCase() + plan.slice(1);
}

function getTrialMessage(daysLeft: number | null, plan: string) {
  const planLabel = capitalizePlan(plan);
  if (daysLeft === null) return `Your ${planLabel} trial is active.`;
  if (daysLeft <= 0) return `Your ${planLabel} trial has expired.`;
  if (daysLeft === 1) return `Your ${planLabel} trial ends tomorrow.`;

  return `Your ${planLabel} trial has ${daysLeft} days left.`;
}

export function DashboardShell({
  businessName,
  plan,
  logoUrl,
  trialInfo,
  feedbackUrl,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const trialEndsAt = trialInfo?.trialEndsAt ?? trialInfo?.currentPeriodEnd;
  const daysLeft =
    trialInfo?.status === "trialing" ? getDaysLeft(trialEndsAt) : null;

  const showTrialBanner = trialInfo?.status === "trialing";
  const trialExpired = showTrialBanner && daysLeft === 0;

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
              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#10B981] text-sm font-black text-[#020617]">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt={businessName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  "TJ"
                )}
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

      {showTrialBanner && (
        <div
          className={`border-b px-4 py-3 sm:px-6 lg:px-8 ${
            trialExpired
              ? "border-red-400/20 bg-red-400/10"
              : "border-emerald-400/20 bg-emerald-400/10"
          }`}
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p
                className={`text-sm font-black ${
                  trialExpired ? "text-red-300" : "text-emerald-300"
                }`}
              >
                {getTrialMessage(daysLeft, plan)}
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-300">
                Keep testing Tijari. Upgrade when you are ready to continue
                after your trial.
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
              {feedbackUrl && (
                <a
                  href={feedbackUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-white/10 px-4 py-2 text-center text-xs font-black text-slate-200 transition hover:bg-white/10"
                >
                  Give Feedback
                </a>
              )}

              <Link
                href="/dashboard/settings"
                className={`rounded-xl px-4 py-2 text-center text-xs font-black transition ${
                  trialExpired
                    ? "bg-red-400 text-[#020617] hover:bg-red-300"
                    : "bg-[#10B981] text-[#020617] hover:bg-emerald-400"
                }`}
              >
                View Plans
              </Link>
            </div>
          </div>
        </div>
      )}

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
                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#10B981] text-sm font-black text-[#020617]">
                  {logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={logoUrl}
                      alt={businessName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    "TJ"
                  )}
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
              {feedbackUrl && (
                <a
                  href={feedbackUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mb-3 block w-full rounded-2xl border border-[#10B981]/30 bg-[#10B981]/10 px-4 py-4 text-center text-sm font-black text-[#10B981]"
                >
                  Give Beta Feedback
                </a>
              )}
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

        <main className="min-w-0 pb-24 lg:pb-10">{children}</main>
      </div>

      <InstallPrompt />

      {/* Bottom tab bar — mobile only. Desktop keeps the sidebar. */}
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[#020617]/95 backdrop-blur-xl lg:hidden">
        <div className="grid grid-cols-5">
          {bottomTabItems.map(({ label, href, icon: Icon }) => {
            const isActive =
              href === "/dashboard"
                ? pathname === href
                : pathname.startsWith(href);

            return (
              <Link
                key={href}
                href={href}
                className={`flex min-w-0 flex-col items-center gap-1 py-2.5 text-[11px] font-bold transition ${
                  isActive ? "text-[#10B981]" : "text-slate-400"
                }`}
              >
                <Icon size={20} />
                <span className="truncate">{label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="flex min-w-0 flex-col items-center gap-1 py-2.5 text-[11px] font-bold text-slate-400 transition"
          >
            <Menu size={20} />
            <span className="truncate">More</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
