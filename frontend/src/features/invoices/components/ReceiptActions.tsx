"use client";

type ReceiptActionsProps = {
  saleNumber: string;
  amount: number;
};

export function ReceiptActions({ saleNumber, amount }: ReceiptActionsProps) {
  function handlePrint() {
    window.print();
  }

  const shareText = `Receipt ${saleNumber} from Tijari. Total: ₦${Number(
    amount,
  ).toLocaleString("en-NG")}`;

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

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
        Share via WhatsApp
      </a>
    </div>
  );
}
