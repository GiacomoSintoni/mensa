// Turnario in Excel: funzionamento senza internet. Va messo accanto a turnario.html.
// Con internet carica sempre la versione più recente (così gli aggiornamenti arrivano da soli);
// senza internet usa l'ultima versione salvata sul telefono.
const CACHE = "mensa";
const PAGE = "./turnario.html";
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add(new Request(PAGE, { cache: "reload" }))));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await Promise.race([
        fetch(req, { cache: "no-store" }),
        new Promise((_, no) => setTimeout(() => no(new Error("lenta")), 6000)),
      ]);
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      return (await cache.match(req, { ignoreSearch: true })) || (await cache.match(PAGE)) || Response.error();
    }
  })());
});
