"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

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

// Renders the on-screen receipt to a canvas, then wraps that image in a
// PDF sized to match it exactly — no A4 cropping, the PDF page is just
// the receipt. jspdf/html2canvas are already dependencies, unused
// elsewhere until now.
async function generateReceiptPdf(filename: string): Promise<File> {
  const element = document.getElementById("receipt-content");

  if (!element) {
    throw new Error("Could not find the receipt to generate a PDF from.");
  }

  const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ]);

  const canvas = await html2canvas(element, {
    scale: 2, // sharper output than the raw screen resolution
    useCORS: true, // the business logo is loaded from Supabase Storage,
    // a different origin — without this, html2canvas silently skips it
    backgroundColor: "#ffffff",
  });

  const imageData = canvas.toDataURL("image/png");

  // Convert the canvas's pixel size to PDF points (72 per inch) at the
  // same 96dpi assumption browsers use for CSS pixels, so the PDF page
  // matches the receipt's actual proportions instead of an arbitrary
  // fixed page size.
  const pdf = new jsPDF({
    orientation: canvas.width >= canvas.height ? "landscape" : "portrait",
    unit: "pt",
    format: [(canvas.width * 72) / 96, (canvas.height * 72) / 96],
  });

  pdf.addImage(
    imageData,
    "PNG",
    0,
    0,
    (canvas.width * 72) / 96,
    (canvas.height * 72) / 96,
  );

  const blob = pdf.output("blob");
  return new File([blob], filename, { type: "application/pdf" });
}

function downloadFile(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function ReceiptActions({
  saleNumber,
  amount,
  customerPhone,
  businessName = "Tijari",
  documentType = "receipt",
}: ReceiptActionsProps) {
  const [isPreparing, setIsPreparing] = useState(false);
  const [error, setError] = useState("");

  function handlePrint() {
    window.print();
  }

  async function handleShare() {
    setError("");
    setIsPreparing(true);

    try {
      const filename = `${documentType}-${saleNumber}.pdf`;
      const file = await generateReceiptPdf(filename);

      const shareText = `Hello, here is your ${documentType} ${saleNumber} from ${businessName}. Total: ${formatCurrency(amount)}`;

      const canShareFile =
        typeof navigator !== "undefined" &&
        "canShare" in navigator &&
        navigator.canShare?.({ files: [file] });

      if (canShareFile) {
        try {
          await navigator.share({
            files: [file],
            title: `${businessName} — ${documentType} ${saleNumber}`,
            text: shareText,
          });
          return;
        } catch (shareError) {
          // AbortError means the person closed the share sheet on
          // purpose — that's not a failure, don't fall back to a
          // surprise download on top of a deliberate cancel.
          if (
            shareError instanceof Error &&
            shareError.name === "AbortError"
          ) {
            return;
          }
          // Any other share failure: fall through to download below.
        }
      }

      // No file-sharing support at all (most desktop browsers, some
      // older phones) or the share attempt failed for a real reason —
      // download the actual PDF automatically instead of leaving the
      // person with nothing.
      downloadFile(file);
    } catch {
      setError("Could not generate the PDF. Try Print / Save as PDF instead.");
    } finally {
      setIsPreparing(false);
    }
  }

  return (
    <div className="no-print flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handlePrint}
          className="rounded-xl bg-[#10B981] px-5 py-3 text-sm font-black text-[#020617] transition hover:bg-emerald-400"
        >
          Print / Save as PDF
        </button>

        <button
          type="button"
          onClick={handleShare}
          disabled={isPreparing}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-black text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPreparing && <Loader2 size={14} className="animate-spin" />}
          {isPreparing
            ? "Preparing PDF..."
            : customerPhone
              ? "Send PDF to Customer"
              : "Share PDF"}
        </button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  );
}
