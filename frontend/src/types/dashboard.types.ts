export type DashboardPeriod = "today" | "week" | "month";

export type DashboardMetricSet = {
  revenue: number;
  profit: number;
  purchasesCost: number;
  salesCount: number;
  purchaseCount: number;
  unitsSold: number;
  unitsBought: number;
};

export type DashboardMetrics = Record<DashboardPeriod, DashboardMetricSet>;

export type DashboardLowStockProduct = {
  id: string;
  name: string;
  sku: string | null;
  quantity: number;
  low_stock_threshold: number;
};

export type DashboardRecentSale = {
  id: string;
  sale_number: string;
  payment_status: "paid" | "pending";
  total_amount: number;
  total_profit: number;
  created_at: string;
};

export type DashboardRecentPurchase = {
  id: string;
  product_name: string;
  quantity: number;
  total_cost: number;
  created_at: string;
};

export type DashboardTrendPoint = {
  label: string;
  revenue: number;
  profit: number;
};

export type DashboardPreferences = {
  show_inventory_worth: boolean;
  show_sales_summary: boolean;
  show_purchase_summary: boolean;
  show_profit_summary: boolean;
  show_low_stock_alerts: boolean;
};

export type DashboardPlanUsage = {
  productsUsed: number;
  productLimit: number;
  salesThisMonth: number;
  salesLimit: number;
  staffLimit: number;
  storageLimitMb: number;
};
