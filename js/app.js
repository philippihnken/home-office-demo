/*
 * Start, Zustand, Router, Ereignisse.
 * URL-Parameter (optional):
 *   ?name=Anna          setzt den Namen (wird nur lokal gespeichert und aus der Adresse entfernt)
 *   ?datum=2026-12-12     simuliert ein anderes Datum zum Testen
 */
(function (HO) {
  "use strict";
  var R = HO.regeln, U = HO.ui, D = HO.daten = HO.startdaten;
  var param = new URLSearchParams(location.search);
  var heute = /^\d{4}-\d{2}-\d{2}$/.test(param.get("datum") || "") ? param.get("datum") : R.iso(new Date());

  var z = HO.speicher.laden();
  function neuStarten(behalten) {
    z = behalten || {};
    var echt = R.iso(new Date()); // ein simuliertes ?datum in der Zukunft darf den Start nicht verschieben
    z.start = heute < echt ? heute : echt; z.erledigt = {}; z.notizen = {}; z.entwuerfe = {};
    z.eigene = D.eigeneAufgaben.map(function (a) {
      return { id: a.id, text: a.text, min: a.min, erstellt: R.plusTage(z.start, a.tag), erledigtAm: null };
    });
  }
  if (!z.start) neuStarten();

  var name = (param.get("name") || "").trim().slice(0, 40);
  if (name) {
    z.name = name;
    param.delete("name");
    history.replaceState(null, "", location.pathname + (param.toString() ? "?" + param : "") + location.hash);
  }
  HO.speicher.speichern(z);

  var fotos = [], zuletzt = null, letzteAnsicht = null, letzterParam = null, ringVorher = null;
  var inhalt = document.getElementById("inhalt");

  function erledige(id, wert) { z.erledigt[id] = { am: heute, wert: wert }; zuletzt = id; }

  function kontext(p) {
    return {
      d: D, z: z, heute: heute, param: p, fotos: fotos, zuletzt: zuletzt,
      k: R.kennzahlen(D, z, heute), a: R.tagesaufgaben(D, z, heute), erledige: erledige,
      markiere: function (id) { zuletzt = id; }
    };
  }

  function route() {
    var h = location.hash.replace(/^#\/?/, "").split("/");
    var p = null;
    try { p = h[1] ? decodeURIComponent(h[1]) : null; } catch (e) { p = null; }
    return { ansicht: HO.ansichten[h[0]] ? h[0] : "start", param: p };
  }

  function zeichne() {
    var r = route(), v = HO.ansichten[r.ansicht], c = kontext(r.param);
    var wechsel = r.ansicht !== letzteAnsicht, blattNeu = r.param && r.param !== letzterParam;
    // kein Eintritt mit offenem Blatt: transform würde das fixierte Blatt verschieben
    inhalt.innerHTML = '<div class="spalte' + (wechsel && !r.param ? " eintritt" : "") + '">' + v.zeichne(c) + "</div>";
    if (wechsel) inhalt.scrollTop = 0;
    var blatt = inhalt.querySelector(".blatt-huelle");
    if (blatt && blattNeu) blatt.classList.add("oeffnet");
    letzteAnsicht = r.ansicht; letzterParam = r.param;
    document.body.dataset.ansicht = r.ansicht;
    document.body.classList.toggle("ruhig", !!z.ruhig);
    document.body.classList.toggle("blatt-offen", !!blatt);
    document.title = (v.titel === "Start" ? "" : v.titel + " · ") + "Hausverwaltung";

    var mehrAktiv = ["finanzen", "abrechnungen", "mietanpassungen", "dokumente", "einstellungen"].indexOf(r.ansicht) !== -1;
    document.querySelectorAll(".tabs [data-tab]").forEach(function (t) {
      var aktiv = t.dataset.tab === r.ansicht || (t.dataset.tab === "mehr" && mehrAktiv);
      t.classList.toggle("aktiv", aktiv);
      if (aktiv) t.setAttribute("aria-current", "page"); else t.removeAttribute("aria-current");
    });
    document.getElementById("mehr").hidden = true;

    U.hintergrund(U.themaWaehlen(z, heute, fotos));

    // Ring vom alten zum neuen Stand animieren
    var ring = inhalt.querySelector(".ring-fort");
    if (ring) {
      var ziel = ring.getAttribute("data-ziel");
      if (ringVorher !== null && ringVorher !== ziel) {
        ring.style.strokeDashoffset = ringVorher;
        ring.getBoundingClientRect();
        ring.style.strokeDashoffset = ziel;
      }
      ringVorher = ziel;
    }
    zuletzt = null;
  }

  function sichern() {
    if (!HO.speicher.speichern(z)) U.toast("Speichern hat nicht geklappt. Bitte Speicherplatz auf dem Gerät prüfen.");
  }

  // Globale Aktionen (gelten in jeder Ansicht)
  var global = {
    "mehr": function () { document.getElementById("mehr").hidden = false; return false; },
    "mehr-zu": function () { document.getElementById("mehr").hidden = true; return false; },
    "name": function (form) {
      var wert = form.querySelector("input").value.trim().slice(0, 40);
      if (!wert) return false;
      z.name = wert;
      return "Schön, dass du da bist, " + wert;
    },
    "hinweis-zu": function () { z.hinweisWeg = true; }
  };

  function ausfuehren(name, el, e) {
    var v = HO.ansichten[route().ansicht];
    var fn = (v.aktionen && v.aktionen[name]) || global[name];
    if (!fn) { console.warn("Unbekannte Aktion:", name); return; }
    var vorher = R.tagesaufgaben(D, z, heute).feiern;
    var ergebnis = fn(el, kontext(route().param), e);
    if (ergebnis === false) return;
    sichern();
    zeichne();
    var nachher = R.tagesaufgaben(D, z, heute).feiern;
    if (!vorher && nachher) U.toast("Alles erledigt für heute. Enjoy your day");
    else if (typeof ergebnis === "string") U.toast(ergebnis);
  }

  document.addEventListener("click", function (e) {
    var el = e.target.closest("button[data-aktion], a[data-aktion]");
    if (el) { e.preventDefault(); ausfuehren(el.dataset.aktion, el, e); }
  });
  document.addEventListener("change", function (e) {
    if (e.target.matches("input[data-aktion], select[data-aktion], textarea[data-aktion]")) ausfuehren(e.target.dataset.aktion, e.target, e);
  });
  document.addEventListener("submit", function (e) {
    var f = e.target.closest("form[data-aktion]");
    if (f) { e.preventDefault(); ausfuehren(f.dataset.aktion, f, e); }
  });
  window.addEventListener("hashchange", zeichne);

  // iOS hält die App oft über Nacht offen: beim Zurückkehren offene Eingaben sichern und das Datum neu bestimmen
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") {
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      return;
    }
    if (param.get("datum")) return;
    var neu = R.iso(new Date());
    if (neu !== heute) { heute = neu; zeichne(); }
  });
  // Mehr-Blatt auch schließen, wenn der gewählte Bereich schon offen ist
  document.querySelector(".mehr-raster").addEventListener("click", function () { document.getElementById("mehr").hidden = true; });

  function fotosLaden() {
    return HO.speicher.fotos().then(function (liste) {
      var alt = fotos;
      fotos = (liste || []).filter(function (f) { return f.blob; }).sort(function (a, b) { return a.erstellt - b.erstellt; })
        .map(function (f) { return { id: f.id, url: URL.createObjectURL(f.blob) }; });
      alt.forEach(function (f) { URL.revokeObjectURL(f.url); });
    }).catch(function (err) { console.warn("Fotos nicht verfügbar", err); });
  }

  // Für asynchrone Aktionen (Fotos) und das Zurücksetzen
  HO.app = {
    neu: function (text) { sichern(); zeichne(); if (text) U.toast(text); },
    sichern: sichern,
    zustand: function () { return z; },
    fotosLaden: fotosLaden,
    zuruecksetzen: function () {
      neuStarten({ name: z.name, thema: z.thema, fotosRotation: z.fotosRotation, ruhig: z.ruhig, hinweisWeg: z.hinweisWeg });
      ringVorher = null;
    }
  };

  zeichne();
  fotosLaden().then(function () { if (fotos.length) zeichne(); });

  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(function (err) { console.warn("Offline-Modus nicht verfügbar", err); });
  }
})(window.HO);
