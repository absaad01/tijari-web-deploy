import { requireUser } from "@/lib/auth";
import { DashboardOverview } from "@/features/dashboard/components/DashboardOverview";
import type {
  DashboardLowStockProduct,
  DashboardMetrics,
  DashboardPlanUsage,
  DashboardPreferences,
  DashboardRecentPurchase,
  DashboardRecentSale,
  DashboardTrendPoint,
} from "@/types/dashboard.types";
import {
  DashboardSetupChecklist,
  type SetupChecklistItem,
} from "@/features/dashboard/components/DashboardSetupChecklist";
import { DashboardQuickActions } from "@/features/dashboard/components/DashboardQuickActions";

type ProductRow = {
  id: string;
  name: string;
  sku: string | null;
  quantity: number;
  cost_price: number;
  low_stock_threshold: number;
};

type SaleRow = {
  id: string;
  sale_number: string;
  payment_status: "paid" | "pending";
  total_amount: number;
  total_profit: number;
  created_at: string;
};

type SaleItemRow = {
  quantity: number;
  created_at: string;
};

type PurchaseItemRow = {
  id: string;
  product_name: string;
  quantity: number;
  total_cost: number;
  created_at: string;
};

function startOfToday() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

function startOfWeek() {
  const date = startOfToday();
  const day = date.getDay();
  const diff = day === 0 ? 6 : day - 1;
  date.setDate(date.getDate() - diff);
  return date;
}

function startOfMonth() {
  const date = new Date();
  date.setDate(1);
  date.setHours(0, 0, 0, 0);
  return date;
}

function isAfterDate(value: string, date: Date) {
  return new Date(value).getTime() >= date.getTime();
}

function buildMetrics(
  sales: SaleRow[],
  saleItems: SaleItemRow[],
  purchases: PurchaseItemRow[],
  startDate: Date,
) {
  const periodSales = sales.filter((sale) =>
    isAfterDate(sale.created_at, startDate),
  );
  const periodSaleItems = saleItems.filter((item) =>
    isAfterDate(item.created_at, startDate),
  );
  const periodPurchases = purchases.filter((purchase) =>
    isAfterDate(purchase.created_at, startDate),
  );

  return {
    revenue: periodSales.reduce(
      (sum, sale) => sum + Number(sale.total_amount),
      0,
    ),
    profit: periodSales.reduce(
      (sum, sale) => sum + Number(sale.total_profit),
      0,
    ),
    purchasesCost: periodPurchases.reduce(
      (sum, purchase) => sum + Number(purchase.total_cost),
      0,
    ),
    salesCount: periodSales.length,
    purchaseCount: periodPurchases.length,
    unitsSold: periodSaleItems.reduce(
      (sum, item) => sum + Number(item.quantity),
      0,
    ),
    unitsBought: periodPurchases.reduce(
      (sum, item) => sum + Number(item.quantity),
      0,
    ),
  };
}

function buildTrend(sales: SaleRow[]): DashboardTrendPoint[] {
  const points: DashboardTrendPoint[] = [];

  for (let index = 6; index >= 0; index--) {
    const date = new Date();
    date.setDate(date.getDate() - index);
    date.setHours(0, 0, 0, 0);

    const nextDate = new Date(date);
    nextDate.setDate(date.getDate() + 1);

    const daySales = sales.filter((sale) => {
      const saleDate = new Date(sale.created_at);
      return saleDate >= date && saleDate < nextDate;
    });

    points.push({
      label: date.toLocaleDateString("en-NG", { weekday: "short" }),
      revenue: daySales.reduce(
        (sum, sale) => sum + Number(sale.total_amount),
        0,
      ),
      profit: daySales.reduce(
        (sum, sale) => sum + Number(sale.total_profit),
        0,
      ),
    });
  }

  return points;
}

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { supabase, userId } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, business_id")
    .eq("id", userId)
    .single();

  const businessId = profile?.business_id;
  const monthStart = startOfMonth().toISOString();

  // Every query below only depends on businessId, not on each other —
  // running them one at a time (the original code) meant this page paid
  // for 11 sequential round-trips before it could render anything.
  // Promise.all fires them together instead, so the page waits for the
  // *slowest single query* rather than the *sum of all of them*.
  const [
    { data: business },
    { data: subscription },
    { data: preferences },
    { data: products },
    { data: sales },
    { data: saleItems },
    { data: purchases },
    { count: onboardingProductCount },
    { count: onboardingStockInCount },
    { count: onboardingSalesCount },
    { count: onboardingActivityCount },
  ] = businessId
    ? await Promise.all([
        supabase
          .from("businesses")
          .select("id, name, phone, address, plan, created_at")
          .eq("id", businessId)
          .single(),
        supabase
          .from("subscriptions")
          .select(
            `
            plan,
            status,
            product_limit,
            sales_limit_per_month,
            staff_limit,
            storage_limit_mb,
            current_period_end
          `,
          )
          .eq("business_id", businessId)
          .single(),
        supabase
          .from("dashboard_preferences")
          .select(
            `
            show_inventory_worth,
            show_sales_summary,
            show_purchase_summary,
            show_profit_summary,
            show_low_stock_alerts
          `,
          )
          .eq("business_id", businessId)
          .single(),
        supabase
          .from("products")
          .select("id, name, sku, quantity, cost_price, low_stock_threshold")
          .eq("business_id", businessId)
          .eq("is_deleted", false),
        supabase
          .from("sales")
          .select(
            "id, sale_number, payment_status, total_amount, total_profit, created_at",
          )
          .eq("business_id", businessId)
          .eq("is_deleted", false)
          .gte("created_at", monthStart)
          .order("created_at", { ascending: false }),
        supabase
          .from("sale_items")
          .select("quantity, created_at")
          .eq("business_id", businessId)
          .eq("is_deleted", false)
          .gte("created_at", monthStart),
        supabase
          .from("purchase_items")
          .select("id, product_name, quantity, total_cost, created_at")
          .eq("business_id", businessId)
          .eq("is_deleted", false)
          .gte("created_at", monthStart)
          .order("created_at", { ascending: false }),
        supabase
          .from("products")
          .select("id", { count: "exact", head: true })
          .eq("business_id", businessId)
          .eq("is_deleted", false),
        supabase
          .from("purchase_items")
          .select("id", { count: "exact", head: true })
          .eq("business_id", businessId)
          .eq("is_deleted", false),
        supabase
          .from("sales")
          .select("id", { count: "exact", head: true })
          .eq("business_id", businessId)
          .eq("is_deleted", false),
        supabase
          .from("activity_logs")
          .select("id", { count: "exact", head: true })
          .eq("business_id", businessId),
      ])
    : [
        { data: null },
        { data: null },
        { data: null },
        { data: null },
        { data: null },
        { data: null },
        { data: null },
        { count: 0 },
        { count: 0 },
        { count: 0 },
        { count: 0 },
      ];

  const productRows = (products ?? []) as ProductRow[];
  const saleRows = (sales ?? []) as SaleRow[];
  const saleItemRows = (saleItems ?? []) as SaleItemRow[];
  const purchaseRows = (purchases ?? []) as PurchaseItemRow[];

  const inventoryWorth = productRows.reduce(
    (sum, product) =>
      sum + Number(product.quantity) * Number(product.cost_price),
    0,
  );

  const metrics: DashboardMetrics = {
    today: buildMetrics(saleRows, saleItemRows, purchaseRows, startOfToday()),
    week: buildMetrics(saleRows, saleItemRows, purchaseRows, startOfWeek()),
    month: buildMetrics(saleRows, saleItemRows, purchaseRows, startOfMonth()),
  };

  const lowStockProducts: DashboardLowStockProduct[] = productRows
    .filter((product) => product.quantity <= product.low_stock_threshold)
    .slice(0, 5);

  const recentSales: DashboardRecentSale[] = saleRows.slice(0, 5);

  const recentPurchases: DashboardRecentPurchase[] = purchaseRows.slice(0, 5);

  const trend = buildTrend(saleRows);

  const hasBusinessDetails = Boolean(
    business?.name?.trim() &&
    (business?.phone?.trim() || business?.address?.trim()),
  );

  const setupChecklist: SetupChecklistItem[] = [
    {
      id: "business-profile",
      title: "Complete business profile",
      description:
        "Add your business phone or address so receipts look professional.",
      href: "/dashboard/settings",
      cta: "Update profile",
      isComplete: hasBusinessDetails,
    },
    {
      id: "first-product",
      title: "Add your first product",
      description:
        "Create a product with cost price, selling price, and low-stock threshold.",
      href: "/dashboard/inventory",
      cta: "Add product",
      isComplete: (onboardingProductCount ?? 0) > 0,
    },
    {
      id: "first-stock-in",
      title: "Record stock-in",
      description:
        "Add newly purchased stock so your inventory quantity becomes accurate.",
      href: "/dashboard/purchases",
      cta: "Record stock-in",
      isComplete: (onboardingStockInCount ?? 0) > 0,
    },
    {
      id: "first-sale",
      title: "Record first sale",
      description:
        "Sell products, deduct stock automatically, and track revenue and profit.",
      href: "/dashboard/sales",
      cta: "Record sale",
      isComplete: (onboardingSalesCount ?? 0) > 0,
    },
    {
      id: "receipt-invoice",
      title: "View receipt or invoice",
      description:
        "Open a sale receipt, print it, or share it with a customer on WhatsApp.",
      href: "/dashboard/invoices",
      cta: "View receipts",
      isComplete: (onboardingSalesCount ?? 0) > 0,
    },
    {
      id: "activity-log",
      title: "Check activity log",
      description:
        "Review daily records of product changes, stock-in, sales, and settings updates.",
      href: "/dashboard/activity",
      cta: "View activity",
      isComplete: (onboardingActivityCount ?? 0) > 0,
    },
  ];

  const safePreferences: DashboardPreferences = {
    show_inventory_worth: preferences?.show_inventory_worth ?? true,
    show_sales_summary: preferences?.show_sales_summary ?? true,
    show_purchase_summary: preferences?.show_purchase_summary ?? true,
    show_profit_summary: preferences?.show_profit_summary ?? true,
    show_low_stock_alerts: preferences?.show_low_stock_alerts ?? true,
  };

  const planUsage: DashboardPlanUsage = {
    productsUsed: productRows.length,
    productLimit: subscription?.product_limit ?? 25,
    salesThisMonth: metrics.month.salesCount,
    salesLimit: subscription?.sales_limit_per_month ?? 50,
    staffLimit: subscription?.staff_limit ?? 1,
    storageLimitMb: subscription?.storage_limit_mb ?? 0,
  };

  return (
    <section className="space-y-5">
      <DashboardQuickActions />

      <DashboardSetupChecklist items={setupChecklist} />

      <DashboardOverview
        businessName={business?.name ?? "your business"}
        inventoryWorth={inventoryWorth}
        metrics={metrics}
        lowStockProducts={lowStockProducts}
        recentSales={recentSales}
        recentPurchases={recentPurchases}
        trend={trend}
        preferences={safePreferences}
        planUsage={planUsage}
      />
    </section>
  );
}
