(function (HO) {
  "use strict";
  var U = HO.ui, R = HO.regeln;

  function fall(f, c) {
    var w = f.w, e = c.z.erledigt[f.id], wahl = e && e.wert;
    var gesperrt = f.status === "gesperrt";
    return '<section class="karte fall"><div class="karte-kopf"><h2 class="karten-titel">Wohnung ' + w.nr + " · " + U.esc(w.mieter) + "</h2>" +
      '<span class="betrag">+' + U.euro(f.plusMonat) + "<small> / Monat</small></span></div>" +
      '<p class="text3">' + U.esc(w.hausName) + " · " + w.flaeche + " m²</p>" +
      '<dl class="daten">' +
      "<dt>Jetzt</dt><dd>" + U.euro(w.kalt) + ' <span class="text3">' + U.qm(w.kalt / w.flaeche) + "</span></dd>" +
      "<dt>Vergleichsmiete</dt><dd>" + U.euro(f.vergleich) + ' <span class="text3">' + U.qm(w.vergleichQm) + "</span></dd>" +
      "<dt>Kappungsgrenze</dt><dd>" + U.euro(f.kappung) + "</dd>" +
      "<dt>Möglich</dt><dd>" + U.euro(f.ziel) + ' <span class="text3">begrenzt durch ' + f.durch + "</span></dd>" +
      (gesperrt ? "<dt>Verlangen ab</dt><dd>" + U.datum(f.verlangenAb) + "</dd>" : "<dt>Wirksam frühestens</dt><dd>" + U.datum(f.wirksamAb) + "</dd>") +
      "</dl>" +
      (gesperrt ? '<p class="text3">Noch in der Sperrfrist von 12 Monaten.</p>' :
        '<div class="knopf-reihe"><button class="knopf' + (wahl === "geprueft" ? " gewaehlt" : " zweit") + '" data-aktion="entscheiden" data-id="' + f.id + '" data-wert="geprueft" aria-pressed="' + (wahl === "geprueft") + '">' + (wahl === "geprueft" ? U.icon("check", "klein") : "") + "Geprüft</button>" +
        '<button class="knopf' + (wahl === "zurueck" ? " gewaehlt" : " zweit") + '" data-aktion="entscheiden" data-id="' + f.id + '" data-wert="zurueck" aria-pressed="' + (wahl === "zurueck") + '">Zurückstellen</button></div>') +
      "</section>";
  }

  HO.ansichten.mietanpassungen = {
    titel: "Mietanpassungen",
    zeichne: function (c) {
      var faelle = c.k.mietfaelle;
      var pruefbar = faelle.filter(function (f) { return f.status === "pruefbar"; });
      var gesperrt = faelle.filter(function (f) { return f.status === "gesperrt"; });
      var aus = faelle.filter(function (f) { return f.status === "ausgenommen"; }).length;
      var html = '<header class="kopf"><h1>Mietanpassungen</h1><p class="text2">' + pruefbar.length + " Mietverhältnisse mit Prüfbedarf</p></header>";
      html += '<section class="karte"><span class="label">Potenzial</span><span class="zahl">' + U.euro(c.k.potenzial) + '<span class="von"> pro Jahr</span></span>' +
        '<p class="text3">Vereinfachte Prüfung: Sperrfrist 12 Monate nach der letzten Erhöhung, Wirkung ab dem 3. Monat nach Zugang, frühestens 15 Monate nach der letzten Erhöhung, Kappungsgrenze ' + R.KAPPUNG_PROZENT + ' % in 3 Jahren. ' +
        aus + " Verträge mit Staffel- oder Indexmiete sind ausgenommen. Keine Rechtsberatung.</p></section>";
      html += '<div class="raster">' + pruefbar.map(function (f) { return fall(f, c); }).join("") + "</div>";
      if (gesperrt.length) html += '<h2 class="abschnitt">Später prüfbar</h2><div class="raster">' + gesperrt.map(function (f) { return fall(f, c); }).join("") + "</div>";
      return html;
    },
    aktionen: {
      entscheiden: function (el, c) {
        c.erledige(el.dataset.id, el.dataset.wert);
        return el.dataset.wert === "geprueft" ? "Als geprüft markiert" : "Zurückgestellt";
      }
    }
  };
})(window.HO);
