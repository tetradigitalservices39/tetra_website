/*
 * Service worker for /admin/offline: keeps the page and its files on the phone,
 * so the page opens again with no internet and no Wi-Fi.
 * Lists live in the page's own storage; this only serves the page files.
 */
const CACHE = "tetra-offline-v1";
const PAGE = "/admin/offline";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.add(PAGE).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // The page: try the Mac first (fresh build), else the saved copy.
  if (req.mode === "navigate" && url.pathname === PAGE) {
    event.respondWith(
      withTimeout(fetch(req), 4000)
        .then((res) => {
          if (res.ok) caches.open(CACHE).then((c) => c.put(PAGE, res.clone()));
          return res;
        })
        .catch(() => caches.match(PAGE).then((r) => r || Response.error()))
    );
    return;
  }

  // Built files never change under the same name: saved copy first.
  if (url.pathname.startsWith("/_next/static/") || url.pathname === "/offline.webmanifest" || url.pathname === "/logo.svg") {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone()));
            return res;
          })
      )
    );
  }
});
