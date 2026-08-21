"use client";

import { useEffect, useRef, useState, useId } from "react";
import { X, ScanLine, ScanText, Type, Loader2, Keyboard } from "lucide-react";

type ImeiScannerProps = {
  slotLabel: string;
  alreadyScanned: string[];
  // An array so a single OCR capture that finds two IMEIs on one label
  // (common on dual-SIM box stickers) can hand back both at once —
  // the caller decides how many slots to fill from what's returned.
  onConfirm: (imeis: string[]) => void;
  onClose: () => void;
  allowMultiFill?: boolean;
};

type Mode = "barcode" | "ocr" | "manual";

// A real IMEI is 14-16 digits (sometimes written with spaces). Pull
// every distinct run of that length out of whatever OCR reads —
// dual-SIM labels print two of these right next to each other, so
// grabbing only the single longest one (the old approach) silently
// threw the second one away.
function extractImeiCandidates(rawText: string): string[] {
  const digitRuns = rawText.match(/\d[\d\s]{10,}\d/g) ?? [];
  const cleaned = digitRuns
    .map((run) => run.replace(/\s+/g, ""))
    .filter((run) => run.length >= 14 && run.length <= 17);
  return Array.from(new Set(cleaned));
}

export function ImeiScanner({
  slotLabel,
  alreadyScanned,
  onConfirm,
  onClose,
  allowMultiFill = false,
}: ImeiScannerProps) {
  const regionId = useId().replace(/:/g, "");
  const [mode, setMode] = useState<Mode>("barcode");
  const [manualValue, setManualValue] = useState("");
  const [manualHint, setManualHint] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(
    null,
  );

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
  const [ocrCandidates, setOcrCandidates] = useState<string[]>([]);

  function isDuplicate(value: string) {
    return alreadyScanned.includes(value.trim());
  }

  function tryConfirm(values: string[]) {
    const cleaned = values.map((v) => v.trim()).filter(Boolean);
    const duplicate = cleaned.find(isDuplicate);

    if (duplicate) {
      setDuplicateWarning(
        `${duplicate} was already scanned for another SIM slot — reposition and try again.`,
      );
      return;
    }

    setDuplicateWarning(null);
    onConfirm(cleaned);
  }

  // --- Barcode mode ---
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
          { fps: 10, qrbox: { width: 260, height: 100 } },
          (decodedText) => {
            tryConfirm([decodedText]);
          },
          undefined,
        );

        if (!cancelled) setBarcodeStarting(false);
      } catch {
        if (!cancelled) {
          // No camera at all (most PCs) or permission was denied — this
          // is exactly the case a USB barcode scanner covers, since it
          // types into whatever text field is focused. Drop straight
          // into manual mode instead of leaving a dead scan screen.
          setBarcodeStarting(false);
          setMode("manual");
          setManualHint(
            "No camera found. Type the IMEI, or scan it with a USB barcode scanner — it types straight into this field.",
          );
        }
      }
    }

    start();

    return () => {
      cancelled = true;
      const scanner = barcodeScannerRef.current;
      barcodeScannerRef.current = null;

      if (!scanner) return;

      // html5-qrcode's stop() throws SYNCHRONOUSLY (not a rejected
      // promise) if the camera isn't actually in a running/paused state
      // yet. A .catch() on the returned promise doesn't catch a
      // synchronous throw, so this needs its own try/catch.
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
  }, [mode, regionId]);

  // --- OCR mode: own raw camera feed + Tesseract on captured frames ---
  useEffect(() => {
    if (mode !== "ocr") return;

    let cancelled = false;

    async function start() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "environment",
            width: { ideal: 1920 },
            height: { ideal: 1080 },
            // @ts-expect-error -- focusMode isn't in the standard lib.dom
            // constraint types yet, but Chrome on Android honors it.
            advanced: [{ focusMode: "continuous" }],
          },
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
          setMode("manual");
          setManualHint(
            "No camera found. Type the IMEI, or scan it with a USB barcode scanner — it types straight into this field.",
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
    setOcrCandidates([]);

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

      const candidates = extractImeiCandidates(text);

      if (candidates.length === 0) {
        setOcrError(
          "Couldn't read a clear IMEI. Try again with better lighting, or type it in.",
        );
      } else {
        setOcrCandidates(candidates);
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
    tryConfirm([trimmed]);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#1E293B] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-black text-white">
            {mode === "ocr" ? (
              <ScanText size={18} className="text-[#10B981]" />
            ) : mode === "manual" ? (
              <Keyboard size={18} className="text-[#10B981]" />
            ) : (
              <ScanLine size={18} className="text-[#10B981]" />
            )}
            {slotLabel}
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

        {duplicateWarning && (
          <p className="mt-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
            {duplicateWarning}
          </p>
        )}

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
              Align the frame over just one IMEI barcode. If two are on the
              same label, scan one now and reposition for the other.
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
              Line up the printed IMEI digits, hold steady, then capture. If
              two IMEIs are on the label, both can come from one capture.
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

            {ocrCandidates.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-xs text-slate-300">
                  {ocrCandidates.length > 1
                    ? "We found more than one IMEI — check them and choose:"
                    : "We read this — check it matches before confirming:"}
                </p>

                {ocrCandidates.map((candidate, index) => (
                  <div
                    key={`${candidate}-${index}`}
                    className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3"
                  >
                    <input
                      value={candidate}
                      onChange={(event) => {
                        const next = [...ocrCandidates];
                        next[index] = event.target.value;
                        setOcrCandidates(next);
                      }}
                      className="w-full rounded-lg border border-white/10 bg-[#020617] px-3 py-2 font-mono text-white outline-none focus:border-[#10B981]"
                    />
                    <button
                      type="button"
                      onClick={() => tryConfirm([candidate])}
                      className="mt-2 w-full rounded-lg bg-[#10B981] px-4 py-2 text-sm font-black text-[#020617] transition hover:bg-emerald-400"
                    >
                      Use for {slotLabel}
                    </button>
                  </div>
                ))}

                {allowMultiFill && ocrCandidates.length >= 2 && (
                  <button
                    type="button"
                    onClick={() => tryConfirm(ocrCandidates)}
                    className="w-full rounded-xl border border-[#10B981]/40 px-4 py-3 text-sm font-black text-[#10B981] transition hover:bg-[#10B981]/10"
                  >
                    Use both — fill this and the next SIM slot
                  </button>
                )}
              </div>
            )}
          </>
        )}

        {mode === "manual" && (
          <div className="mt-4">
            {manualHint && (
              <p className="mb-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300">
                {manualHint}
              </p>
            )}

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
            onClick={() => {
              setManualHint(null);
              setMode("manual");
            }}
            className="mt-3 flex w-full items-center justify-center gap-2 text-xs font-bold text-slate-400 transition hover:text-white"
          >
            <Type size={14} />
            Type it in instead
          </button>
        )}

        {mode === "manual" && manualHint === null && (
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
