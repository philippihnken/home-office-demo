/*
 * Speicher: Zustand (nur Änderungen) in localStorage, eigene Fotos in IndexedDB.
 * Fotos gehören nicht in localStorage: ca. 5 MB Grenze, danach scheitert das Speichern der Häkchen.
 */
(function (HO) {
  "use strict";
  var SCHLUESSEL = "homeoffice-v1";

  function laden() {
    try { return JSON.parse(localStorage.getItem(SCHLUESSEL)) || {}; } catch (e) { return {}; }
  }
  function speichern(z) {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(z)); return true; } catch (e) { console.error(e); return false; }
  }

  var dbVersprechen = null;
  function db() {
    if (!dbVersprechen) dbVersprechen = new Promise(function (ok, fehler) {
      var r = indexedDB.open("homeoffice", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("fotos", { keyPath: "id" }); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { fehler(r.error); };
    });
    return dbVersprechen;
  }
  function transaktion(modus, arbeit) {
    return db().then(function (d) {
      return new Promise(function (ok, fehler) {
        var t = d.transaction("fotos", modus), anfrage = arbeit(t.objectStore("fotos"));
        t.oncomplete = function () { ok(anfrage && anfrage.result); };
        t.onerror = function () { fehler(t.error); };
      });
    });
  }

  HO.speicher = {
    laden: laden,
    speichern: speichern,
    fotos: function () { return transaktion("readonly", function (s) { return s.getAll(); }); },
    fotoSpeichern: function (foto) { return transaktion("readwrite", function (s) { return s.put(foto); }); },
    fotoLoeschen: function (id) { return transaktion("readwrite", function (s) { return s.delete(id); }); }
  };
})(window.HO = window.HO || {});
