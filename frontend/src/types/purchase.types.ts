export type PurchaseHistoryItem = {
  id: string;
  purchase_id: string;
  business_id: string;
  product_id: string;
  product_name: string;
  product_sku: string | null;
  quantity: number;
  cost_price: number;
  total_cost: number;
  created_at: string;
};

export type PurchaseFormProduct = {
  id: string;
  name: string;
  sku: string | null;
  quantity: number;
  cost_price: number;
};
