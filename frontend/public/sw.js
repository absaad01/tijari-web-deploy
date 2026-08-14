// Minimal service worker. Its only job right now is to exist — Chrome
// and Android require an active service worker with a fetch handler
// before they'll consider the app "installable" and fire the
// beforeinstallprompt event. This does not cache anything or enable
// offline use; that's a separate, much bigger feature (see the
// long-term plan — offline sync is intentionally not built yet).

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// A no-op fetch handler is required for installability, but we deliberately
// do NOT intercept/cache anything here — just pass every request straight
// through to the network.
self.addEventListener("fetch", () => {});
