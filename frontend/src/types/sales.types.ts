export type SaleFormProduct = {
  id: string;
  name: string;
  sku: string | null;
  quantity: number;
  selling_price: number;
  cost_price: number;
  category: "phone" | "other";
  phone_type: "feature" | "smartphone" | null;
  ram_gb: number | null;
  rom_gb: number | null;
};

export type SaleCartItem = {
  product_id: string;
  name: string;
  sku: string | null;
  available_quantity: number;
  quantity: number;
  selling_price: number;
  imei1?: string;
  imei2?: string;
  imei3?: string;
  colour?: string;
};

export type SaleHistoryItem = {
  id: string;
  business_id: string;
  sale_number: string;
  payment_status: "paid" | "pending";
  customer_name: string | null;
  customer_phone: string | null;
  total_amount: number;
  total_profit: number;
  is_deleted: boolean;
  deleted_at: string | null;
  created_at: string;
};
