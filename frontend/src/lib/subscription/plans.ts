export type InternalPlan = "starter" | "pro" | "business";

export const PLAN_LABELS: Record<InternalPlan, string> = {
  starter: "Starter",
  pro: "Pro",
  business: "Business",
};

export const PLAN_PRICES: Record<InternalPlan, string> = {
  starter: "₦1,000/month",
  pro: "₦10,000/month",
  business: "₦25,000/month",
};

export const PLAN_LIMITS = {
  starter: {
    products: "25 products",
    sales: "50 sales/month",
    staff: "1 user",
    storage: "No image storage",
  },
  pro: {
    products: "500 products",
    sales: "2,000 sales/month",
    staff: "1 user",
    storage: "200MB storage",
  },
  business: {
    products: "5,000 products",
    sales: "15,000 sales/month",
    staff: "Up to 5 staff later",
    storage: "1GB storage",
  },
} satisfies Record<InternalPlan, Record<string, string>>;

export const PLAN_DESCRIPTIONS: Record<InternalPlan, string> = {
  starter:
    "For very small shops that want to start managing stock, sales, receipts, and activity records seriously.",
  pro: "For active small businesses that need more capacity and stronger daily tracking.",
  business:
    "For growing businesses that need larger limits, staff support, and priority operations.",
};

export function isKnownPlan(plan?: string | null): plan is InternalPlan {
  return plan === "starter" || plan === "pro" || plan === "business";
}

export function getPlanDisplayName(plan?: string | null) {
  if (isKnownPlan(plan)) {
    return PLAN_LABELS[plan];
  }

  return "Starter";
}

export function getPlanPrice(plan?: string | null) {
  if (isKnownPlan(plan)) {
    return PLAN_PRICES[plan];
  }

  return PLAN_PRICES.starter;
}
