"use client";

import { useActionState, useRef, useState } from "react";
import { ImageIcon, Trash2, Upload } from "lucide-react";
import {
  uploadLogoAction,
  removeLogoAction,
  type SettingsActionState,
} from "@/app/(dashboard)/dashboard/settings/actions";

const initialState: SettingsActionState = {};
const MAX_DIMENSION = 512;

// Resize/compress in the browser before it ever reaches the server —
// a phone camera photo can be several MB and way larger than a logo
// needs to be. Shrinks the longest side to MAX_DIMENSION and re-encodes
// as JPEG, which also strips any weird source format issues.
function resizeImage(file: File): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
      const width = Math.round(img.width * scale);
      const height = Math.round(img.height * scale);

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas not supported."));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Could not process image."));
            return;
          }
          resolve(
            new File([blob], "logo.jpg", { type: "image/jpeg" }),
          );
        },
        "image/jpeg",
        0.9,
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read image."));
    };

    img.src = url;
  });
}

export function LogoUploadForm({
  currentLogoUrl,
}: {
  currentLogoUrl: string | null;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(currentLogoUrl);
  const [processing, setProcessing] = useState(false);
  const [processError, setProcessError] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [removing, setRemoving] = useState(false);

  const [state, formAction, isPending] = useActionState(
    uploadLogoAction,
    initialState,
  );

  async function handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setProcessError("");
    setProcessing(true);

    try {
      const resized = await resizeImage(file);
      setPendingFile(resized);
      setPreview(URL.createObjectURL(resized));
    } catch {
      setProcessError("Could not process that image. Try a different file.");
    } finally {
      setProcessing(false);
    }
  }

  const [removeError, setRemoveError] = useState("");

  async function handleRemove() {
    setRemoving(true);
    setRemoveError("");
    const result = await removeLogoAction();
    if (result.error) {
      setRemoveError(result.error);
      setRemoving(false);
      return;
    }
    setPreview(null);
    setPendingFile(null);
    setRemoving(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-[#1E293B]/70 p-5 sm:p-6">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#10B981]">
        Branding
      </p>
      <h2 className="mt-3 text-xl font-black text-white">Business logo</h2>
      <p className="mt-2 text-sm leading-6 text-slate-400">
        Shown on your dashboard and on printed receipts. Free on every plan.
      </p>

      <div className="mt-5 flex items-center gap-4">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#020617]">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt="Business logo preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageIcon size={24} className="text-slate-600" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          {state.error && (
            <p className="mb-2 rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-xs text-red-200">
              {state.error}
            </p>
          )}
          {processError && (
            <p className="mb-2 rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-xs text-red-200">
              {processError}
            </p>
          )}
          {removeError && (
            <p className="mb-2 rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-xs text-red-200">
              {removeError}
            </p>
          )}
          {state.message && (
            <p className="mb-2 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-xs text-emerald-200">
              {state.message}
            </p>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileSelect}
            className="w-full text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-xs file:font-bold file:text-slate-200"
          />

          <div className="mt-3 flex gap-2">
            <form
              action={(formData) => {
                if (pendingFile) formData.set("logo", pendingFile);
                formAction(formData);
              }}
            >
              <button
                type="submit"
                disabled={!pendingFile || processing || isPending}
                className="flex items-center gap-2 rounded-xl bg-[#10B981] px-4 py-2 text-sm font-black text-[#020617] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Upload size={14} />
                {processing
                  ? "Processing..."
                  : isPending
                    ? "Saving..."
                    : "Save logo"}
              </button>
            </form>

            {currentLogoUrl && (
              <button
                type="button"
                onClick={handleRemove}
                disabled={removing}
                className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm font-bold text-slate-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={14} />
                {removing ? "Removing..." : "Remove"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
