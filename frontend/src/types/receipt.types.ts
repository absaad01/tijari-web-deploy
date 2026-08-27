export type ReceiptSale = {
  id: string;
  business_id: string;
  sale_number: string;
  payment_status: "paid" | "pending";
  customer_name: string | null;
  customer_phone: string | null;
  total_amount: number;
  is_deleted: boolean;
  deleted_at: string | null;
  created_at: string;
};

export type ReceiptSaleItem = {
  id: string;
  sale_id: string;
  product_name: string;
  product_sku: string | null;
  quantity: number;
  selling_price: number;
  total_amount: number;
  imei1: string | null;
  imei2: string | null;
  imei3: string | null;
  colour: string | null;
};

export type ReceiptBusiness = {
  id: string;
  name: string;
  phone: string | null;
  address: string | null;
  logo_url: string | null;
};
