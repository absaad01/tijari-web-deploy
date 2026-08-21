"use client";

import { useEffect, useId, useRef, useState } from "react";
import { X, ScanLine } from "lucide-react";

type BarcodeScannerProps = {
  onScan: (decodedText: string) => void;
  onClose: () => void;
};

// Opens the device camera and decodes 1D barcodes (the kind printed on
// phone boxes for IMEI) as well as QR codes. Falls back gracefully —
// if the camera can't start (no permission, no HTTPS, desktop with no
// webcam), the parent form still has a manual IMEI input, so this is
// an enhancement, not a hard dependency.
export function BarcodeScanner({ onScan, onClose }: BarcodeScannerProps) {
  const regionId = useId().replace(/:/g, "");
  const scannerRef = useRef<import("html5-qrcode").Html5Qrcode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function start() {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (cancelled) return;

        const scanner = new Html5Qrcode(regionId);
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 260, height: 160 } },
          (decodedText) => {
            onScan(decodedText.trim());
          },
          undefined,
        );

        if (!cancelled) setStarting(false);
      } catch {
        if (!cancelled) {
          setError(
            "Could not access the camera. You can still type the IMEI in below.",
          );
          setStarting(false);
        }
      }
    }

    start();

    return () => {
      cancelled = true;
      const scanner = scannerRef.current;
      scannerRef.current = null;

      if (!scanner) return;

      // See ImeiScanner.tsx for why this needs a try/catch, not just
      // a .catch() on the promise — stop() can throw synchronously.
      try {
        const stopResult = scanner.stop();
        Promise.resolve(stopResult)
          .then(() => scanner.clear())
          .catch(() => {});
      } catch {
        // Scanner was never actually running — nothing to stop.
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regionId]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#1E293B] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-black text-white">
            <ScanLine size={18} className="text-[#10B981]" />
            Scan IMEI barcode
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close scanner"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl bg-black">
          <div id={regionId} className="w-full" />
        </div>

        {starting && (
          <p className="mt-3 text-center text-xs text-slate-400">
            Starting camera…
          </p>
        )}

        {error && (
          <p className="mt-3 text-center text-xs text-amber-300">{error}</p>
        )}

        <p className="mt-3 text-center text-xs text-slate-500">
          Point the camera at the barcode under the IMEI on the phone box.
        </p>
      </div>
    </div>
  );
}
