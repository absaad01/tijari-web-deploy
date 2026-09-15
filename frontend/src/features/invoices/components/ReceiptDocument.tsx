import type {
  ReceiptBusiness,
  ReceiptSale,
  ReceiptSaleItem,
} from "@/types/receipt.types";

type ReceiptDocumentProps = {
  sale: ReceiptSale;
  items: ReceiptSaleItem[];
  business: ReceiptBusiness;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function ReceiptDocument({
  sale,
  items,
  business,
}: ReceiptDocumentProps) {
  const documentTitle = sale.payment_status === "paid" ? "Receipt" : "Invoice";

  return (
    <article
      id="receipt-content"
      className="receipt-print-area overflow-hidden rounded-3xl border border-white/10 bg-white text-[#0F172A] shadow-2xl"
    >
      <div className="border-b border-slate-200 bg-[#0F172A] p-6 text-white print:bg-white print:text-black">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#10B981] text-sm font-black text-[#020617]">
                {business.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={business.logo_url}
                    alt={business.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  "TJ"
                )}
              </div>
              <div>
                <h1 className="text-2xl font-black">{business.name}</h1>
                <p className="text-sm text-slate-300 print:text-slate-700">
                  Powered by Tijari
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-1 text-sm text-slate-300 print:text-slate-700">
              {business.phone && <p>Phone: {business.phone}</p>}
              {business.address && <p>Address: {business.address}</p>}
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
              {documentTitle}
            </p>
            <h2 className="mt-2 text-3xl font-black">{sale.sale_number}</h2>
            <p className="mt-2 text-sm text-slate-300 print:text-slate-700">
              {formatDate(sale.created_at)}
            </p>

            {sale.is_deleted && (
              <p className="mt-3 rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-xs font-black text-red-300 print:text-red-700">
                VOIDED
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid gap-4 border-b border-slate-200 pb-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-black uppercase tracking-wide text-slate-500">
              Customer
            </p>
            <p className="mt-2 text-lg font-black">
              {sale.customer_name || "Walk-in Customer"}
            </p>
            {sale.customer_phone && (
              <p className="mt-1 text-sm text-slate-600">
                {sale.customer_phone}
              </p>
            )}
          </div>

          <div className="sm:text-right">
            <p className="text-xs font-black uppercase tracking-wide text-slate-500">
              Payment Status
            </p>
            <p
              className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-black uppercase ${
                sale.payment_status === "paid"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {sale.payment_status}
            </p>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
          <div className="hidden bg-slate-100 text-sm font-black uppercase tracking-wide text-slate-500 sm:grid sm:grid-cols-[1.5fr_0.5fr_0.7fr_0.8fr]">
            <div className="p-4">Item</div>
            <div className="p-4 text-right">Qty</div>
            <div className="p-4 text-right">Price</div>
            <div className="p-4 text-right">Total</div>
          </div>

          <div className="divide-y divide-slate-200">
            {items.map((item) => (
              <div
                key={item.id}
                className="grid gap-3 p-4 sm:grid-cols-[1.5fr_0.5fr_0.7fr_0.8fr] sm:gap-0"
              >
                <div className="min-w-0">
                  <p className="break-words font-bold">{item.product_name}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.product_sku ?? "No SKU"}
                  </p>
                  {(item.colour || item.imei1) && (
                    <p className="mt-1 break-words text-xs text-slate-500">
                      {item.colour && <span>{item.colour}</span>}
                      {item.colour && item.imei1 && <span> • </span>}
                      {item.imei1 && <span>IMEI: {item.imei1}</span>}
                      {item.imei2 && <span> / {item.imei2}</span>}
                      {item.imei3 && <span> / {item.imei3}</span>}
                    </p>
                  )}
                </div>

                <div className="flex justify-between text-sm sm:block sm:text-right">
                  <span className="font-bold text-slate-500 sm:hidden">
                    Qty
                  </span>
                  <span>{item.quantity}</span>
                </div>

                <div className="flex justify-between text-sm sm:block sm:text-right">
                  <span className="font-bold text-slate-500 sm:hidden">
                    Price
                  </span>
                  <span>{formatCurrency(item.selling_price)}</span>
                </div>

                <div className="flex justify-between text-sm font-black sm:block sm:text-right">
                  <span className="font-bold text-slate-500 sm:hidden">
                    Total
                  </span>
                  <span>{formatCurrency(item.total_amount)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <div className="w-full max-w-sm rounded-2xl bg-slate-100 p-5">
            <div className="flex justify-between text-sm text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(sale.total_amount)}</span>
            </div>

            <div className="mt-4 flex justify-between border-t border-slate-300 pt-4 text-xl font-black">
              <span>Total</span>
              <span>{formatCurrency(sale.total_amount)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          <p className="font-bold text-slate-800">
            Thank you for your business.
          </p>
          <p className="mt-1">
            This document was generated by Tijari. Keep it for your records.
          </p>
        </div>
      </div>
    </article>
  );
}
