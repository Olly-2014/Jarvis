// Service worker di J.A.R.V.I.S.: rete per prima, cache solo se sei offline.
const C = "jarvis-shell-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(r, { cache: "no-store" }).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(C).then((c) => c.put(r.url.split("?")[0], copy)); }
      return res;
    }).catch(() => caches.match(r.url.split("?")[0]).then((m) => m || caches.match(self.registration.scope)))
  );
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { if ("focus" in c) return c.focus(); }
    return self.clients.openWindow(self.registration.scope);
  }));
});
