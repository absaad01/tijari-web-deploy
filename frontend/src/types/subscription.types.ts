export type SubscriptionPlan = "starter" | "pro" | "business";

export type SubscriptionStatus =
  | "trialing"
  | "active"
  | "past_due"
  | "cancelled"
  | "suspended";

export type BusinessSubscription = {
  id: string;
  business_id: string;
  plan: "starter" | "pro" | "business";
  status: "trialing" | "active" | "past_due" | "cancelled" | "suspended";
  product_limit: number;
  sales_limit_per_month: number;
  staff_limit: number;
  storage_limit_mb: number;
  trial_started_at: string | null;
  trial_ends_at: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
};

export type SubscriptionUsage = {
  productsUsed: number;
  productLimit: number;
  salesUsedThisMonth: number;
  salesLimitPerMonth: number;
  staffLimit: number;
  storageLimitMb: number;
};
