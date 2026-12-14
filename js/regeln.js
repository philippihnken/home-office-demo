/*
 * Reine Rechenregeln. Keine Systemuhr, kein DOM: jede Funktion bekommt "heute" (JJJJ-MM-TT).
 * Rechtsregeln vereinfacht, keine Rechtsberatung.
 */
(function (HO) {
  "use strict";

  var MIN = { umsatz: 1, nachricht: 3, beleg: 1, dokument: 3, miete: 4 };
  var KAPPUNG_PROZENT = 20; // § 558 Abs. 3 BGB; 15 % bei Landesverordnung nicht abgebildet

  // ---------- Datum ----------
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function alsDatum(iso) { var p = iso.split("-"); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function alsIso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function plusTage(iso, n) { var d = alsDatum(iso); d.setDate(d.getDate() + n); return alsIso(d); }
  function plusMonate(iso, n) {
    var d = alsDatum(iso), tag = d.getDate();
    d.setDate(1); d.setMonth(d.getMonth() + n);
    d.setDate(Math.min(tag, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    return alsIso(d);
  }
  function tageZwischen(von, bis) { return Math.round((alsDatum(bis) - alsDatum(von)) / 864e5); }
  function spaeter(a, b) { return a > b ? a : b; }

  // ---------- Bestand ----------
  function vermietet(d) { return d.wohnungen.filter(function (w) { return w.mieter; }); }
  function sichtbar(x, tag) { return x.tag <= tag; }
  function tagSeitStart(z, heute) { return Math.max(0, tageZwischen(z.start, heute)); }

  // ---------- Zahlungsabgleich ----------
  function vorschlag(u, wohnungen) {
    var text = u.auftraggeber + " " + u.zweck;
    var kandidaten = wohnungen.filter(function (w) { return w.mieter; });
    var name = kandidaten.filter(function (w) { return new RegExp("(^|[^\\wäöüß])" + w.nachname + "($|[^\\wäöüß])", "i").test(text); });
    var betrag = kandidaten.filter(function (w) { return w.warm === u.betrag; });
    var beides = name.filter(function (w) { return betrag.indexOf(w) !== -1; });
    if (beides.length === 1) return { wohnung: beides[0].id, sicher: true };
    if (name.length === 1) return { wohnung: name[0].id, sicher: false };
    if (betrag.length === 1) return { wohnung: betrag[0].id, sicher: false };
    return null;
  }

  function zahlungen(d, z, heute) {
    var tag = tagSeitStart(z, heute), erl = z.erledigt || {};
    var mietmonat = z.start.slice(0, 7);
    var sichtbare = d.umsaetze.filter(function (u) { return sichtbar(u, tag); });
    var zugeordnet = {}, kommt = {}, imAbgleich = {};
    d.umsaetze.forEach(function (u) { if (u.art === "miete") imAbgleich[u.fuer] = true; });
    sichtbare.forEach(function (u) {
      if (u.art !== "miete") return;
      if (erl[u.id]) { zugeordnet[erl[u.id].wert] = (zugeordnet[erl[u.id].wert] || 0) + u.betrag; return; }
      var v = vorschlag(u, d.wohnungen); // "im Abgleich" nur nach sichtbarem Vorschlag, nicht nach der Demo-Auflösung
      if (v) kommt[v.wohnung] = true;
    });
    var liste = vermietet(d).map(function (w) {
      var verbucht = !imAbgleich[w.id] && d.offeneMieten.indexOf(w.id) === -1;
      return { w: w, bezahlt: verbucht || !!zugeordnet[w.id], betrag: verbucht ? w.warm : (zugeordnet[w.id] || 0) };
    });
    var faellig = mietmonat + "-03";
    return {
      mietmonat: mietmonat,
      soll: liste.reduce(function (s, x) { return s + x.w.warm; }, 0),
      ist: liste.reduce(function (s, x) { return s + x.betrag; }, 0),
      bezahlt: liste.filter(function (x) { return x.bezahlt; }).length,
      vermietet: liste.length,
      status: liste.reduce(function (m, x) { m[x.w.id] = x.bezahlt ? "bezahlt" : kommt[x.w.id] ? "abgleich" : "offen"; return m; }, {}),
      // shortcut: welche Mieten schon vorab verbucht sind, legt die Demo über "fuer" fest; eine echte Bankanbindung würde das liefern
      offeneUmsaetze: sichtbare.filter(function (u) { return !erl[u.id]; }),
      heuteZugeordnet: sichtbare.filter(function (u) { return erl[u.id] && erl[u.id].am === heute; }),
      // Ein Vorschlag ist keine Zahlung: offen bleibt alles, was nicht verbucht oder zugeordnet ist
      forderungen: liste.filter(function (x) { return !x.bezahlt; }).map(function (x) {
        return { w: x.w, betrag: x.w.warm, verzug: Math.max(0, tageZwischen(faellig, heute)), imAbgleich: !!kommt[x.w.id] };
      })
    };
  }

  // ---------- Mietanpassung (§§ 557a, 557b, 558, 558b BGB, vereinfacht) ----------
  function mietpruefung(w, heute) {
    if (!w.mieter) return null;
    if (w.mietart !== "standard") return { w: w, status: "ausgenommen" };
    var basis = w.letzteErhoehung || w.seit;
    var vergleich = Math.round(w.vergleichQm * w.flaeche);
    var kappung = Math.floor(w.mieteVor3J * (100 + KAPPUNG_PROZENT) / 100);
    var ziel = Math.min(vergleich, kappung);
    var plus = ziel - w.kalt;
    if (plus <= 0) return { w: w, status: "kein Potenzial" };
    var verlangenAb = plusMonate(basis, 12);
    var zugang = alsDatum(spaeter(heute, verlangenAb));
    var dritterMonat = alsIso(new Date(zugang.getFullYear(), zugang.getMonth() + 3, 1, 12));
    return {
      w: w, status: heute >= verlangenAb ? "pruefbar" : "gesperrt",
      vergleich: vergleich, kappung: kappung, ziel: ziel, durch: vergleich <= kappung ? "Vergleichsmiete" : "Kappungsgrenze",
      plusMonat: plus, plusJahr: plus * 12, verlangenAb: verlangenAb,
      wirksamAb: spaeter(dritterMonat, plusMonate(basis, 15))
    };
  }

  function mietfaelle(d, heute) {
    return d.wohnungen.map(function (w) {
      var f = mietpruefung(w, heute);
      if (f) { f.id = "m-" + w.id; f.tag = d.pruefTage[w.id] || 0; }
      return f;
    }).filter(Boolean);
  }

  // ---------- Fristen ----------
  function nebenkosten(heute) {
    var j = +heute.slice(0, 4);
    return { jahr: j - 1, frist: j + "-12-31", tage: tageZwischen(heute, j + "-12-31") };
  }
  function grundsteuer(heute) {
    var j = +heute.slice(0, 4);
    return ["02-15", "05-15", "08-15", "11-15"].map(function (t) { return j + "-" + t; })
      .concat([(j + 1) + "-02-15"]).filter(function (t) { return t >= heute; })[0];
  }
  function jaehrlich(mmtt, heute) {
    var j = +heute.slice(0, 4), t = j + "-" + mmtt;
    return t >= heute ? t : (j + 1) + "-" + mmtt;
  }
  function fristen(d, heute) {
    var nk = nebenkosten(heute);
    var liste = [
      { titel: "Nebenkostenabrechnung " + nk.jahr, detail: "Zugang beim Mieter bis", datum: nk.frist },
      { titel: "Grundsteuer", detail: "Quartalsrate für alle Häuser", datum: grundsteuer(heute) }
    ].concat(d.fristen.map(function (f) { return { titel: f.titel, detail: f.detail, datum: jaehrlich(f.jaehrlich, heute) }; }));
    liste.forEach(function (f) { f.tage = tageZwischen(heute, f.datum); });
    return liste.sort(function (a, b) { return a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : 0; });
  }

  // ---------- Kennzahlen ----------
  function kennzahlen(d, z, heute) {
    var erl = z.erledigt || {}, tag = tagSeitStart(z, heute);
    var faelle = mietfaelle(d, heute);
    var pruefbar = faelle.filter(function (f) { return f.status === "pruefbar"; });
    var offenDoks = d.dokumenteFehlen.filter(function (x) { return !erl[x.id]; });
    var unvollstaendig = {};
    offenDoks.forEach(function (x) { if (x.wohnung) unvollstaendig[x.wohnung] = true; });
    var hausOffen = {};
    d.belegeFehlen.forEach(function (b) { if (!erl[b.id]) hausOffen[b.haus] = (hausOffen[b.haus] || 0) + 1; });
    var nachrichten = d.nachrichten.filter(function (n) { return sichtbar(n, tag); });
    return {
      tag: tag,
      wohnungen: d.wohnungen.length,
      vermietet: vermietet(d).length,
      zahlungen: zahlungen(d, z, heute),
      mietfaelle: faelle,
      potenzial: pruefbar.filter(function (f) { return !(erl[f.id] && erl[f.id].wert === "zurueck"); })
        .reduce(function (s, f) { return s + f.plusJahr; }, 0),
      pruefbar: pruefbar.length,
      aktenVollstaendig: d.wohnungen.filter(function (w) { return !unvollstaendig[w.id]; }).length,
      unvollstaendig: unvollstaendig,
      vertraegeFehlen: offenDoks.filter(function (x) { return x.art === "Mietvertrag"; }).length,
      hausOffen: hausOffen,
      haeuserBereit: d.haeuser.filter(function (h) { return !hausOffen[h.id]; }).length,
      nachrichten: nachrichten,
      nachrichtenOffen: nachrichten.filter(function (n) { return !erl[n.id]; }),
      fristen: fristen(d, heute),
      nebenkosten: nebenkosten(heute)
    };
  }

  // ---------- Tagesaufgaben (20-Minuten-Prinzip) ----------
  function tagesaufgaben(d, z, heute) {
    var tag = tagSeitStart(z, heute), erl = z.erledigt || {};
    var gruppen = [
      { id: "umsatz", titel: "Zahlungen zuordnen", ziel: "#/finanzen", items: d.umsaetze },
      { id: "nachricht", titel: "Antworten freigeben", ziel: "#/nachrichten", items: d.nachrichten },
      { id: "beleg", titel: "Belege abhaken", ziel: "#/abrechnungen", items: d.belegeFehlen },
      { id: "dokument", titel: "Dokumente digitalisieren", ziel: "#/dokumente", items: d.dokumenteFehlen },
      { id: "miete", titel: "Mietanpassungen prüfen", ziel: "#/mietanpassungen",
        items: mietfaelle(d, heute).filter(function (f) { return f.status === "pruefbar"; }) }
    ];
    var zeilen = [], gesamt = 0, erledigt = 0, restMin = 0;
    gruppen.forEach(function (g) {
      var offen = g.items.filter(function (x) { return sichtbar(x, tag) && !erl[x.id]; }).length;
      var fertig = g.items.filter(function (x) { return erl[x.id] && erl[x.id].am === heute; }).length;
      if (!offen && !fertig) return;
      zeilen.push({ id: g.id, titel: g.titel, ziel: g.ziel, offen: offen, fertig: fertig, min: offen * MIN[g.id] });
      gesamt += offen + fertig; erledigt += fertig; restMin += offen * MIN[g.id];
    });
    var eigene = (z.eigene || []).filter(function (a) { return a.erstellt <= heute && (!a.erledigtAm || a.erledigtAm === heute); });
    eigene.forEach(function (a) { gesamt++; if (a.erledigtAm) erledigt++; else restMin += a.min; });
    return { zeilen: zeilen, eigene: eigene, gesamt: gesamt, erledigt: erledigt, restMin: restMin, feiern: feiern(gesamt, gesamt - erledigt) };
  }
  function feiern(gesamt, offen) { return gesamt > 0 && offen === 0; }

  // ---------- Begrüßung, Spruch, Thema, Installation ----------
  function gruss(stunde) { return stunde >= 5 && stunde < 11 ? "Good morning" : stunde >= 11 && stunde < 17 ? "Good afternoon" : "Good evening"; }
  function tagNummer(heute) { return tageZwischen("2000-01-01", heute); }
  function spruch(heute, sprueche) { return sprueche[tagNummer(heute) % sprueche.length]; }
  function weihnachtszeit(heute) { var mt = heute.slice(5); return mt >= "12-01" && mt <= "12-26"; }
  function themaDesTages(heute, pool) { return weihnachtszeit(heute) ? "christmas" : pool[tagNummer(heute) % pool.length]; }
  // shortcut: iPadOS meldet sich als Mac und bekommt keinen Hinweis; die Anleitung steht in den Einstellungen.
  function installHinweis(ua, standalone) { return /iPhone|iPad|iPod/.test(ua) && !standalone; }

  HO.regeln = {
    MIN: MIN, KAPPUNG_PROZENT: KAPPUNG_PROZENT,
    iso: alsIso, plusTage: plusTage, plusMonate: plusMonate, tageZwischen: tageZwischen, tagSeitStart: tagSeitStart,
    vermietet: vermietet, sichtbar: sichtbar, vorschlag: vorschlag, zahlungen: zahlungen,
    mietpruefung: mietpruefung, mietfaelle: mietfaelle,
    nebenkosten: nebenkosten, grundsteuer: grundsteuer, fristen: fristen,
    kennzahlen: kennzahlen, tagesaufgaben: tagesaufgaben, feiern: feiern,
    gruss: gruss, spruch: spruch, weihnachtszeit: weihnachtszeit, themaDesTages: themaDesTages, installHinweis: installHinweis
  };
})(window.HO = window.HO || {});
