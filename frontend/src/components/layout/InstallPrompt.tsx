"use client";

import { useEffect, useState } from "react";
import { X, Share, Download } from "lucide-react";

// The event Chrome/Android fires when the app meets install criteria.
// Not in the standard lib.dom types yet, so it's declared here.
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "tijari-install-prompt-dismissed-at";
const DISMISS_COOLDOWN_DAYS = 14;

function isIos() {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    // iOS Safari-specific flag
    (window.navigator as unknown as { standalone?: boolean }).standalone ===
      true
  );
}

function wasRecentlyDismissed() {
  if (typeof window === "undefined") return false;
  const raw = window.localStorage.getItem(DISMISS_KEY);
  if (!raw) return false;
  const dismissedAt = Number(raw);
  if (Number.isNaN(dismissedAt)) return false;
  const daysSince = (Date.now() - dismissedAt) / (1000 * 60 * 60 * 24);
  return daysSince < DISMISS_COOLDOWN_DAYS;
}

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosInstructions, setShowIosInstructions] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .catch(() => {
          // Not fatal — the app just won't be installable this visit.
        });
    }

    if (isStandalone() || wasRecentlyDismissed()) {
      return;
    }

    // Android / Chrome / Edge: the browser tells us when it's ready.
    function handleBeforeInstallPrompt(event: Event) {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    }

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt,
    );

    // iOS Safari never fires beforeinstallprompt — there's no API for
    // it. The only thing we can do is show manual instructions, and
    // only if we're actually in Safari on iOS and not already installed.
    if (isIos()) {
      setShowIosInstructions(true);
    }

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
    };
  }, []);

  function dismiss() {
    setDismissed(true);
    setDeferredPrompt(null);
    setShowIosInstructions(false);
    window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
  }

  async function handleInstallClick() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted" || outcome === "dismissed") {
      dismiss();
    }
  }

  if (dismissed || (!deferredPrompt && !showIosInstructions)) {
    return null;
  }

  return (
    <div className="fixed inset-x-4 bottom-20 z-60 mx-auto max-w-md rounded-2xl border border-white/10 bg-[#1E293B] p-4 shadow-2xl lg:bottom-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#10B981]/10 text-[#10B981]">
          <Download size={20} />
        </span>

        <div className="min-w-0 flex-1">
          <p className="font-black text-white">Install Tijari</p>

          {deferredPrompt ? (
            <p className="mt-1 text-sm text-slate-300">
              Add Tijari to your home screen for faster access, like a
              regular app.
            </p>
          ) : (
            <p className="mt-1 flex flex-wrap items-center gap-1 text-sm text-slate-300">
              Tap
              <Share size={14} className="inline shrink-0" />
              then &quot;Add to Home Screen&quot; to install Tijari.
            </p>
          )}

          {deferredPrompt && (
            <button
              type="button"
              onClick={handleInstallClick}
              className="mt-3 rounded-xl bg-[#10B981] px-4 py-2 text-sm font-black text-[#020617] transition hover:bg-emerald-400"
            >
              Install
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss install prompt"
          className="shrink-0 text-slate-500 transition hover:text-white"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
