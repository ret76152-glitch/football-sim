/* FOOTBALL SIM — офлайн-кэш (при обновлении игры поднимите версию) */
const CACHE = "footballsim-v3";
const CORE = new URL("index.html", self.location).href;
const FILES = [
  "./", "index.html", "manifest.webmanifest", "assets/favicon.svg",
  "css/styles.css",
  "data/countries.js", "data/clubs.js", "data/second-divisions.js", "data/players.js", "data/players-more.js",
  "data/competitions.js", "data/club-logos.js",
  "systems/core.js", "systems/league-engine.js", "systems/match-engine.js", "systems/tournament-engine.js",
  "systems/cup-engine.js", "systems/social-engine.js", "systems/career-engine.js", "systems/save-engine.js",
  "app/ui.js", "app/ui-more.js", "app/main.js"
].map(function (f) { return new URL(f, self.location).href; });

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) {
    return cache.addAll(FILES).catch(function () {});
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then(function (hit) {
      if (hit) return hit;
      return fetch(event.request).then(function (res) {
        const copy = res.clone();
        if (res.ok && new URL(event.request.url).origin === location.origin) {
          caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(CORE);
      });
    })
  );
});
