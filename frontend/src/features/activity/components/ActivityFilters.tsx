import Link from "next/link";

type ActivityFiltersProps = {
  activeType?: string;
  activeAction?: string;
};

const typeFilters = [
  { label: "All", href: "/dashboard/activity", value: "" },
  { label: "Sales", href: "/dashboard/activity?type=sale", value: "sale" },
  {
    label: "Stock-In",
    href: "/dashboard/activity?type=purchase",
    value: "purchase",
  },
  {
    label: "Products",
    href: "/dashboard/activity?type=product",
    value: "product",
  },
  {
    label: "Settings",
    href: "/dashboard/activity?type=settings",
    value: "settings",
  },
];

const actionFilters = [
  { label: "Sale Recorded", href: "/dashboard/activity?action=sale.recorded" },
  { label: "Sale Voided", href: "/dashboard/activity?action=sale.voided" },
  {
    label: "Stock-In Recorded",
    href: "/dashboard/activity?action=stock_in.recorded",
  },
  {
    label: "Stock-In Deleted",
    href: "/dashboard/activity?action=stock_in.deleted",
  },
  {
    label: "Product Created",
    href: "/dashboard/activity?action=product.created",
  },
  {
    label: "Product Updated",
    href: "/dashboard/activity?action=product.updated",
  },
  {
    label: "Product Deleted",
    href: "/dashboard/activity?action=product.deleted",
  },
];

export function ActivityFilters({
  activeType,
  activeAction,
}: ActivityFiltersProps) {
  return (
    <div className="space-y-4 rounded-3xl border border-white/10 bg-[#1E293B]/70 p-4">
      <div>
        <p className="mb-3 text-sm font-black text-white">Filter by module</p>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {typeFilters.map((filter) => {
            const isActive =
              !activeAction &&
              ((!activeType && !filter.value) || activeType === filter.value);

            return (
              <Link
                key={filter.label}
                href={filter.href}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-black transition ${
                  isActive
                    ? "bg-[#10B981] text-[#020617]"
                    : "border border-white/10 text-slate-300 hover:bg-white/10"
                }`}
              >
                {filter.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm font-black text-white">Quick actions</p>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {actionFilters.map((filter) => {
            const action = filter.href.split("action=")[1];
            const isActive = activeAction === action;

            return (
              <Link
                key={filter.label}
                href={filter.href}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-black transition ${
                  isActive
                    ? "bg-[#3B82F6] text-white"
                    : "border border-white/10 text-slate-300 hover:bg-white/10"
                }`}
              >
                {filter.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
