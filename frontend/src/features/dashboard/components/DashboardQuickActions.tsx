import Link from "next/link";
import { ShoppingCart, ScanLine, PackagePlus } from "lucide-react";

const actions = [
  {
    href: "/dashboard/sales/scan",
    label: "Scan to Sell",
    description: "Sell a phone by IMEI",
    icon: ScanLine,
  },
  {
    href: "/dashboard/sales",
    label: "New Sale",
    description: "Record a sale",
    icon: ShoppingCart,
  },
  {
    href: "/dashboard/purchases",
    label: "Stock In",
    description: "Add new stock",
    icon: PackagePlus,
  },
];

export function DashboardQuickActions() {
  return (
    <div className="grid grid-cols-3 gap-3">
      {actions.map(({ href, label, description, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className="flex min-w-0 flex-col items-center gap-2 rounded-2xl border border-white/10 bg-[#1E293B]/70 px-3 py-4 text-center transition hover:border-[#10B981]/40 hover:bg-[#1E293B] sm:flex-row sm:items-center sm:gap-3 sm:text-left"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#10B981]/10 text-[#10B981]">
            <Icon size={20} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-black text-white">
              {label}
            </span>
            <span className="hidden truncate text-xs text-slate-400 sm:block">
              {description}
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}
