/*
 * Offline: Beim Installieren alle Dateien cachen, danach aus dem Cache liefern und im Hintergrund auffrischen.
 * Neue Versionen kommen dadurch beim übernächsten Öffnen an. Neue Dateien hier eintragen.
 */
var CACHE = "homeoffice";
var DATEIEN = [
  "./", "index.html", "manifest.webmanifest", "css/app.css",
  "daten/startdaten.js", "daten/sprueche.js",
  "js/speicher.js", "js/regeln.js", "js/ui.js", "js/app.js",
  "js/ansichten/start.js", "js/ansichten/aufgaben.js", "js/ansichten/wohnungen.js", "js/ansichten/finanzen.js",
  "js/ansichten/abrechnungen.js", "js/ansichten/mietanpassungen.js", "js/ansichten/nachrichten.js",
  "js/ansichten/dokumente.js", "js/ansichten/einstellungen.js",
  "bilder/icon.svg", "bilder/icon-180.png", "bilder/icon-192.png", "bilder/icon-512.png"
];

self.addEventListener("install", function (e) {
  // cache: "reload" umgeht den HTTP-Cache (GitHub Pages: 10 Minuten), sonst landen alte Dateien im Offline-Cache
  e.waitUntil(caches.open(CACHE)
    .then(function (c) { return c.addAll(DATEIEN.map(function (u) { return new Request(u, { cache: "reload" }); })); })
    .then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  var schluessel = url.origin + url.pathname; // ohne ?name= und ?datum=
  // waitUntil synchron aufrufen, damit auch Safari das Auffrischen im Hintergrund zulässt
  var netz = fetch(schluessel, { cache: "no-cache" }).then(function (antwort) {
    if (!antwort.ok) return antwort;
    var kopie = antwort.clone();
    return caches.open(CACHE).then(function (c) { return c.put(schluessel, kopie); }).then(function () { return antwort; });
  });
  e.waitUntil(netz.catch(function () {}));
  e.respondWith(caches.match(schluessel).then(function (treffer) { return treffer || netz; }));
});
