/* Nagua City: cache only the lightweight installable shell, never the ~184 MB game. */
const SHELL_CACHE = "nagua-city-shell-__BUILD_ID__";
// Etapa 64: assets con hash en el nombre = inmutables. Caché estable entre
// sesiones y builds: no se purga al actualizar, solo cambia el archivo nuevo.
const ASSET_CACHE = "nagua-assets-v1";
const SHELL = [
  "./", "./index.html", "./style.css?v=__BUILD_ID__", "./app.js?v=__BUILD_ID__",
  "./manifest.webmanifest", "./offline.html",
  "./assets/managua-menu-reference.jpg",
  "./icons/icon-192.png", "./icons/icon-512.png"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(SHELL_CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith("nagua-city-shell-") && name !== SHELL_CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  if (url.pathname === scope.pathname + "version.json") { event.respondWith(fetch(request, {cache: "no-store"})); return; }
  // Etapa 64: el juego lleva sello ?v=<build> en la URL, así que cache-first
  // por URL exacta es seguro: misma build = copia local inmediata, build
  // nueva = URL nueva = descarga fresca. Antes era no-store y el teléfono
  // redescargaba ~10 MB en cada apertura.
  if (url.pathname === scope.pathname + "Managua.html") {
    event.respondWith((async () => {
      const cache = await caches.open(ASSET_CACHE);
      const hit = await cache.match(request);
      if (hit) return hit;
      try {
        const response = await fetch(request);
        if (response.ok) event.waitUntil(cache.put(request, response.clone()));
        return response;
      } catch { return caches.match("./offline.html"); }
    })());
    return;
  }
  // Assets de streaming con hash: cache-first para siempre (inmutables).
  if (url.pathname.startsWith(scope.pathname + "assets/stream/") || url.pathname.startsWith(scope.pathname + "assets/armas68/") || url.pathname.startsWith(scope.pathname + "assets/barrio69/") || url.pathname.startsWith(scope.pathname + "assets/casas70/")) {
    event.respondWith((async () => {
      const cache = await caches.open(ASSET_CACHE);
      const hit = await cache.match(request);
      if (hit) return hit;
      const response = await fetch(request);
      if (response.ok) event.waitUntil(cache.put(request, response.clone()));
      return response;
    })());
    return;
  }
  if (request.mode === "navigate") {
    event.respondWith(fetch(request, {cache: "no-store"}).then(response => {
      if (response.ok && url.pathname === scope.pathname) {
        const clone = response.clone();
        event.waitUntil(caches.open(SHELL_CACHE).then(cache => cache.put("./index.html", clone)));
      }
      return response;
    }).catch(() => caches.match("./index.html").then(hit => hit || caches.match("./offline.html"))));
    return;
  }
  // Cache-first only for the explicitly listed small static files.
  const permitted = new Set(SHELL.map(path => new URL(path, scope).pathname));
  if (!permitted.has(url.pathname)) return;
  event.respondWith(caches.match(request).then(hit => hit || fetch(request)));
});
