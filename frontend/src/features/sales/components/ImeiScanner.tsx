"use client";

import { useEffect, useRef, useState, useId } from "react";
import { X, ScanLine, ScanText, Type, Loader2 } from "lucide-react";

type ImeiScannerProps = {
  onConfirm: (imei: string) => void;
  onClose: () => void;
};

type Mode = "barcode" | "ocr" | "manual";

// A real IMEI is 15 digits (sometimes written with spaces). Pull the
// longest run of digits out of whatever OCR reads and use that as the
// best guess — the person still confirms/edits it before it's accepted.
function extractLikelyImei(rawText: string): string {
  const digitRuns = rawText.match(/\d[\d\s]{10,}\d/g) ?? [];
  const cleaned = digitRuns.map((run) => run.replace(/\s+/g, ""));
  const best = cleaned.sort((a, b) => b.length - a.length)[0] ?? "";
  return best.slice(0, 17);
}

export function ImeiScanner({ onConfirm, onClose }: ImeiScannerProps) {
  const regionId = useId().replace(/:/g, "");
  const [mode, setMode] = useState<Mode>("barcode");
  const [manualValue, setManualValue] = useState("");

  const barcodeScannerRef = useRef<import("html5-qrcode").Html5Qrcode | null>(
    null,
  );
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [barcodeStarting, setBarcodeStarting] = useState(true);
  const [barcodeError, setBarcodeError] = useState<string | null>(null);

  const [ocrReady, setOcrReady] = useState(false);
  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [ocrCandidate, setOcrCandidate] = useState("");

  // --- Barcode mode: same approach as BarcodeScanner ---
  useEffect(() => {
    if (mode !== "barcode") return;

    let cancelled = false;

    async function start() {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (cancelled) return;

        const scanner = new Html5Qrcode(regionId);
        barcodeScannerRef.current = scanner;

        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 260, height: 160 } },
          (decodedText) => {
            onConfirm(decodedText.trim());
          },
          undefined,
        );

        if (!cancelled) setBarcodeStarting(false);
      } catch {
        if (!cancelled) {
          setBarcodeError(
            "Could not read a barcode. Try reading the IMEI text instead, or type it in.",
          );
          setBarcodeStarting(false);
        }
      }
    }

    start();

    return () => {
      cancelled = true;
      const scanner = barcodeScannerRef.current;
      if (scanner) {
        scanner
          .stop()
          .then(() => scanner.clear())
          .catch(() => {});
      }
      barcodeScannerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, regionId]);

  // --- OCR mode: own raw camera feed + Tesseract on captured frames ---
  useEffect(() => {
    if (mode !== "ocr") return;

    let cancelled = false;

    async function start() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setOcrReady(true);
      } catch {
        if (!cancelled) {
          setOcrError(
            "Could not access the camera for text reading. Type the IMEI in instead.",
          );
        }
      }
    }

    start();

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setOcrReady(false);
    };
  }, [mode]);

  async function captureAndRead() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    setOcrScanning(true);
    setOcrError(null);
    setOcrCandidate("");

    try {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas not supported.");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const { default: Tesseract } = await import("tesseract.js");
      const {
        data: { text },
      } = await Tesseract.recognize(canvas, "eng");

      const candidate = extractLikelyImei(text);

      if (candidate.length < 14) {
        setOcrError(
          "Couldn't read a clear IMEI. Try again with better lighting, or type it in.",
        );
      } else {
        setOcrCandidate(candidate);
      }
    } catch {
      setOcrError("Text reading failed. Try again, or type the IMEI in.");
    } finally {
      setOcrScanning(false);
    }
  }

  function handleManualSubmit() {
    const trimmed = manualValue.trim();
    if (trimmed.length < 5) return;
    onConfirm(trimmed);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#1E293B] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-black text-white">
            {mode === "ocr" ? (
              <ScanText size={18} className="text-[#10B981]" />
            ) : (
              <ScanLine size={18} className="text-[#10B981]" />
            )}
            {mode === "barcode" && "Scan IMEI barcode"}
            {mode === "ocr" && "Read IMEI text"}
            {mode === "manual" && "Type IMEI"}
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

        {mode === "barcode" && (
          <>
            <div className="mt-4 overflow-hidden rounded-xl bg-black">
              <div id={regionId} className="w-full" />
            </div>

            {barcodeStarting && (
              <p className="mt-3 text-center text-xs text-slate-400">
                Starting camera…
              </p>
            )}

            {barcodeError && (
              <p className="mt-3 text-center text-xs text-amber-300">
                {barcodeError}
              </p>
            )}

            <p className="mt-3 text-center text-xs text-slate-500">
              Point the camera at the IMEI barcode.
            </p>

            <button
              type="button"
              onClick={() => setMode("ocr")}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-slate-200 transition hover:bg-white/10"
            >
              <ScanText size={16} />
              Code won&apos;t scan? Read the text instead
            </button>
          </>
        )}

        {mode === "ocr" && (
          <>
            <div className="relative mt-4 overflow-hidden rounded-xl bg-black">
              {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
              <video ref={videoRef} muted playsInline className="w-full" />
              <canvas ref={canvasRef} className="hidden" />
            </div>

            {!ocrReady && !ocrError && (
              <p className="mt-3 text-center text-xs text-slate-400">
                Starting camera…
              </p>
            )}

            {ocrError && (
              <p className="mt-3 text-center text-xs text-amber-300">
                {ocrError}
              </p>
            )}

            <p className="mt-3 text-center text-xs text-slate-500">
              Line up the printed IMEI digits, hold steady, then capture.
            </p>

            <button
              type="button"
              onClick={captureAndRead}
              disabled={!ocrReady || ocrScanning}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-3 text-sm font-black text-[#020617] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {ocrScanning ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Reading…
                </>
              ) : (
                "Capture & Read"
              )}
            </button>

            {ocrCandidate && (
              <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3">
                <p className="text-xs text-slate-300">
                  We read this — check it matches before confirming:
                </p>
                <input
                  value={ocrCandidate}
                  onChange={(event) => setOcrCandidate(event.target.value)}
                  className="mt-2 w-full rounded-lg border border-white/10 bg-[#020617] px-3 py-2 font-mono text-white outline-none focus:border-[#10B981]"
                />
                <button
                  type="button"
                  onClick={() => onConfirm(ocrCandidate.trim())}
                  className="mt-3 w-full rounded-lg bg-[#10B981] px-4 py-2 text-sm font-black text-[#020617] transition hover:bg-emerald-400"
                >
                  Use this IMEI
                </button>
              </div>
            )}
          </>
        )}

        {mode === "manual" && (
          <div className="mt-4">
            <label className="mb-2 block text-sm font-bold text-slate-200">
              IMEI
            </label>
            <input
              value={manualValue}
              onChange={(event) => setManualValue(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleManualSubmit();
              }}
              placeholder="e.g. 359123456789012"
              className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 font-mono text-white outline-none placeholder:text-slate-500 focus:border-[#10B981]"
              autoFocus
            />
            <p className="mt-2 text-xs text-slate-500">
              Dial *#06# on the phone to display its IMEI if it&apos;s not
              printed anywhere.
            </p>
            <button
              type="button"
              onClick={handleManualSubmit}
              disabled={manualValue.trim().length < 5}
              className="mt-4 w-full rounded-xl bg-[#10B981] px-4 py-3 text-sm font-black text-[#020617] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Use this IMEI
            </button>
          </div>
        )}

        {mode !== "manual" && (
          <button
            type="button"
            onClick={() => setMode("manual")}
            className="mt-3 flex w-full items-center justify-center gap-2 text-xs font-bold text-slate-400 transition hover:text-white"
          >
            <Type size={14} />
            Type it in instead
          </button>
        )}

        {mode === "manual" && (
          <button
            type="button"
            onClick={() => setMode("barcode")}
            className="mt-3 flex w-full items-center justify-center gap-2 text-xs font-bold text-slate-400 transition hover:text-white"
          >
            <ScanLine size={14} />
            Back to scanning
          </button>
        )}
      </div>
    </div>
  );
}
