/*
 * Darstellungshelfer: Formate, Icons, Ring, Toast, Themen und Hintergrund.
 */
(function (HO) {
  "use strict";
  HO.ansichten = HO.ansichten || {};

  // Ein Thema = Bild (sobald vorhanden), Akzent und dunkler Verlauf innerhalb eines Farbtons als Rückfall.
  var THEMEN = [
    { id: "christmas", name: "Christmas Glow", akzent: "#dcae62", v1: "#2b1e15", v2: "#100c0a", bild: false },
    { id: "newyork", name: "New York Nights", akzent: "#d8b46c", v1: "#1d1f27", v2: "#0b0c10", bild: false },
    { id: "california", name: "California Sunset", akzent: "#ea9670", v1: "#2c1b17", v2: "#110c0b", bild: false },
    { id: "mountain", name: "Mountain Lake", akzent: "#86bcb4", v1: "#16211f", v2: "#0a0f0e", bild: false },
    { id: "beach", name: "Beach Morning", akzent: "#86b9d2", v1: "#18212b", v2: "#0b0f13", bild: false },
    { id: "cozy", name: "Cozy Home", akzent: "#dea462", v1: "#261b14", v2: "#100c09", bild: false }
  ];

  var zahl = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 });
  var zahl2 = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  var KURZ = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function euro(n) { return zahl.format(n) + " €"; }
  function qm(n) { return zahl2.format(n) + " €/m²"; }
  function datum(iso) { return iso ? iso.slice(8, 10) + "." + iso.slice(5, 7) + "." + iso.slice(0, 4) : "–"; }
  function datumKurz(iso) { return iso.slice(8, 10) + "." + iso.slice(5, 7) + "."; }
  function datumLang(iso) {
    var p = iso.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2], 12);
    return d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });
  }
  function monat(jjjjmm) { return MONATE[+jjjjmm.slice(5, 7) - 1] + " " + jjjjmm.slice(0, 4); }
  function monatKurz(i) { return KURZ[i]; }
  function inTagen(n) { return n === 0 ? "heute" : n === 1 ? "morgen" : "in " + n + " Tagen"; }
  function vorTagen(n) { return n <= 0 ? "heute" : n === 1 ? "gestern" : "vor " + n + " Tagen"; }
  function ersetzen(text, werte) { return String(text).replace(/\{(\w+)\}/g, function (_, k) { return werte[k] != null ? werte[k] : ""; }); }

  function icon(name, klasse) {
    return '<svg class="i' + (klasse ? " " + klasse : "") + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  }

  function ring(erledigt, gesamt, restMin) {
    var u = 2 * Math.PI * 42, rest = u * (1 - (gesamt ? erledigt / gesamt : 0));
    return '<svg class="ring" viewBox="0 0 100 100" role="img" aria-label="' + erledigt + " von " + gesamt + " erledigt, noch " + restMin + ' Minuten">' +
      '<circle class="ring-spur" cx="50" cy="50" r="42"/>' +
      '<circle class="ring-fort" cx="50" cy="50" r="42" stroke-dasharray="' + u.toFixed(1) + '" data-ziel="' + rest.toFixed(1) + '" style="stroke-dashoffset:' + rest.toFixed(1) + '"/>' +
      '<text x="50" y="52" class="ring-zahl">' + restMin + '</text><text x="50" y="68" class="ring-einheit">Min</text></svg>';
  }

  function balken(wert, max) {
    var p = max ? Math.round(wert / max * 100) : 0;
    return '<div class="balken" role="progressbar" aria-valuenow="' + wert + '" aria-valuemax="' + max + '"><span style="transform:scaleX(' + (p / 100) + ')"></span></div>';
  }

  var toastZeit = null;
  function toast(text) {
    var t = document.getElementById("toast");
    t.textContent = text;
    t.classList.remove("zeigen"); void t.offsetWidth; t.classList.add("zeigen");
    clearTimeout(toastZeit);
    toastZeit = setTimeout(function () { t.classList.remove("zeigen"); }, 2600);
  }

  // Thema bestimmen: fest gewählt, eigenes Foto oder automatisch nach Datum
  function themaWaehlen(z, heute, fotos) {
    var wahl = z.thema || "auto";
    if (wahl.indexOf("foto:") === 0) {
      var f = fotos.filter(function (x) { return "foto:" + x.id === wahl; })[0];
      if (f) return { id: wahl, name: "Eigenes Foto", akzent: "#dcae62", v1: "#1c1a18", v2: "#100f0d", url: f.url };
      wahl = "auto";
    }
    if (wahl === "auto") {
      var pool = THEMEN.filter(function (t) { return t.id !== "christmas"; }).map(function (t) { return t.id; });
      if (z.fotosRotation) pool = pool.concat(fotos.map(function (f) { return "foto:" + f.id; }));
      var id = HO.regeln.themaDesTages(heute, pool);
      if (id.indexOf("foto:") === 0) return themaWaehlen({ thema: id }, heute, fotos);
      wahl = id;
    }
    var t = THEMEN.filter(function (x) { return x.id === wahl; })[0] || THEMEN[0];
    return { id: t.id, name: t.name, akzent: t.akzent, v1: t.v1, v2: t.v2, url: t.bild ? "bilder/themen/" + t.id + ".jpg" : null };
  }

  var letztesThema = null;
  function hintergrund(thema) {
    var schluessel = thema.id + (thema.url || "");
    if (schluessel === letztesThema) return;
    letztesThema = schluessel;
    var s = document.documentElement.style;
    s.setProperty("--akzent", thema.akzent);
    s.setProperty("--v1", thema.v1);
    s.setProperty("--v2", thema.v2);
    s.setProperty("--bild", thema.url ? 'url("' + thema.url + '")' : "none");
    document.body.classList.toggle("mit-bild", !!thema.url);
  }

  // Foto auf Bildschirmbreite verkleinern, damit IndexedDB klein bleibt
  function verkleinern(datei) {
    return createImageBitmap(datei).then(function (bild) {
      var f = Math.min(1, 1170 / bild.width);
      var c = document.createElement("canvas");
      c.width = Math.round(bild.width * f); c.height = Math.round(bild.height * f);
      c.getContext("2d").drawImage(bild, 0, 0, c.width, c.height);
      return new Promise(function (ok, fehler) {
        c.toBlob(function (blob) { if (blob) ok(blob); else fehler(new Error("Foto zu groß")); }, "image/jpeg", 0.8);
      });
    });
  }

  HO.ui = {
    THEMEN: THEMEN, esc: esc, euro: euro, qm: qm, datum: datum, datumKurz: datumKurz, datumLang: datumLang,
    monat: monat, monatKurz: monatKurz, inTagen: inTagen, vorTagen: vorTagen, ersetzen: ersetzen,
    icon: icon, ring: ring, balken: balken, toast: toast, themaWaehlen: themaWaehlen, hintergrund: hintergrund, verkleinern: verkleinern
  };
})(window.HO = window.HO || {});
