export type SubscriptionPlan = "free" | "starter" | "business";

export type SubscriptionStatus = "active" | "suspended" | "cancelled";

export type BusinessSubscription = {
  id: string;
  business_id: string;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  product_limit: number;
  sales_limit_per_month: number;
  staff_limit: number;
  storage_limit_mb: number;
  current_period_start: string;
  current_period_end: string;
};

export type SubscriptionUsage = {
  productsUsed: number;
  productLimit: number;
  salesUsedThisMonth: number;
  salesLimitPerMonth: number;
  staffLimit: number;
  storageLimitMb: number;
};
