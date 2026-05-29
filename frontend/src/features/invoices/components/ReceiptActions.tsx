"use client";

type ReceiptActionsProps = {
  saleNumber: string;
  amount: number;
  customerPhone?: string | null;
  businessName?: string;
  documentType?: "receipt" | "invoice";
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

function getWhatsAppPhone(phone?: string | null) {
  if (!phone) return "";

  return phone.replace(/\D/g, "");
}

export function ReceiptActions({
  saleNumber,
  amount,
  customerPhone,
  businessName = "Tijari",
  documentType = "receipt",
}: ReceiptActionsProps) {
  function handlePrint() {
    window.print();
  }

  const receiptUrl = typeof window !== "undefined" ? window.location.href : "";

  const shareText = `Hello, here is your ${documentType} ${saleNumber} from ${businessName}.

Total: ${formatCurrency(amount)}

View/print it here:
${receiptUrl}`;

  const whatsappPhone = getWhatsAppPhone(customerPhone);

  const whatsappUrl = whatsappPhone
    ? `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(shareText)}`
    : `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <div className="no-print flex flex-col gap-3 sm:flex-row">
      <button
        type="button"
        onClick={handlePrint}
        className="rounded-xl bg-[#10B981] px-5 py-3 text-sm font-black text-[#020617] transition hover:bg-emerald-400"
      >
        Print / Save as PDF
      </button>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noreferrer"
        className="rounded-xl border border-white/10 px-5 py-3 text-center text-sm font-black text-slate-200 transition hover:bg-white/10"
      >
        {customerPhone ? "Send to Customer WhatsApp" : "Share via WhatsApp"}
      </a>
    </div>
  );
}
