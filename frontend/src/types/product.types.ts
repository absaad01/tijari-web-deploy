export type Product = {
  id: string;
  business_id: string;
  name: string;
  sku: string | null;
  description: string | null;
  quantity: number;
  cost_price: number;
  selling_price: number;
  low_stock_threshold: number;
  category: "phone" | "other";
  phone_type: "feature" | "smartphone" | null;
  ram_gb: number | null;
  rom_gb: number | null;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductFormValues = {
  name: string;
  sku?: string;
  description?: string;
  quantity: number;
  cost_price: number;
  selling_price: number;
  low_stock_threshold: number;
  category?: "phone" | "other";
  phone_type?: "feature" | "smartphone";
  ram_gb?: number;
  rom_gb?: number;
};
