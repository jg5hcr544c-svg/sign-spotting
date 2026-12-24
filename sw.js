/* Sign Spotter service worker: makes the app open and work offline on the ward.
   - Pages: network first (so updates arrive quickly), falling back to the saved copy when offline.
   - Other same-origin files: served from the saved copy straight away, refreshed in the background.
   Bump VERSION whenever you deploy a new index.html so old copies are cleared. */
var VERSION = "ss-3.1-86";
var CORE = ["./", "index.html", "config.js", "manifest.json", "icon-192.png", "icon-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      // Add files one by one so a missing optional file (e.g. config.js) doesn't block offline support
      return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function timeout(ms) { return new Promise(function (_, rej) { setTimeout(rej, ms); }); }

self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET") return;
  var url = new URL(r.url);
  if (url.origin !== location.origin) return; // leave analytics, fonts etc. alone

  if (r.mode === "navigate") {
    // Only the app itself is kept for offline use, so the admin page or an error page can never replace it
    if (!/\/(index\.html)?$/.test(url.pathname)) return;
    e.respondWith(
      Promise.race([fetch(r), timeout(4000)]).then(function (res) {
        if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put("index.html", copy); }); }
        return res;
      }).catch(function () {
        return caches.match("index.html").then(function (m) { return m || caches.match("./"); });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(r).then(function (hit) {
      var net = fetch(r).then(function (res) {
        if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(r, copy); }); }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
