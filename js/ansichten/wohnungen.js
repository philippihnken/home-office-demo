(function (HO) {
  "use strict";
  var U = HO.ui, R = HO.regeln;

  function status(w, k) {
    if (!w.mieter) return '<span class="status">frei</span>';
    if (k.zahlungen.status[w.id] === "offen") return '<span class="status"><i class="punkt rot"></i>Miete offen</span>';
    if (k.unvollstaendig[w.id]) return '<span class="status">Akte unvollständig</span>';
    return "";
  }

  function akte(w, c) {
    var k = c.k, erl = c.z.erledigt;
    var heuteStatus = k.zahlungen.status[w.id];
    var spaet = (c.d.verspaetet[w.id] || []);
    var mm = k.zahlungen.mietmonat, m0 = +mm.slice(5, 7) - 1;
    var punkte = "";
    for (var i = 11; i >= 0; i--) {
      var klasse = !w.mieter ? "leer" : i === 0 ? (heuteStatus === "bezahlt" ? "voll" : heuteStatus === "offen" ? "rot" : "leer") : spaet.indexOf(i) !== -1 ? "spaet" : "voll";
      punkte += '<span class="monat"><i class="zpunkt ' + klasse + '"></i>' + U.monatKurz((m0 - i + 12) % 12) + "</span>";
    }
    var doks = ["Mietvertrag", "Übergabeprotokoll", "Kautionsnachweis"].map(function (art) {
      var fehlt = c.d.dokumenteFehlen.filter(function (x) { return x.wohnung === w.id && x.art === art && !erl[x.id]; }).length;
      return '<div class="zeile"><span class="zeile-text">' + art + "</span>" + (fehlt ? '<span class="status">fehlt</span>' : '<span class="status gut">' + U.icon("check", "klein") + "digital</span>") + "</div>";
    }).join("");
    var f = R.mietpruefung(w, c.heute);
    var daten = w.mieter ? [
      ["Mieter", U.esc(w.mieter)], ["Mietbeginn", U.datum(w.seit)], ["Fläche", w.flaeche + " m²"],
      ["Kaltmiete", U.euro(w.kalt)], ["Nebenkosten", U.euro(w.nk)], ["Warmmiete", U.euro(w.warm)],
      ["Miete pro m²", U.qm(w.kalt / w.flaeche)], ["Letzte Erhöhung", U.datum(w.letzteErhoehung)],
      ["Mietart", { standard: "Standard", staffel: "Staffelmiete", index: "Indexmiete" }[w.mietart]]
    ] : [["Status", "frei, wird angeboten"], ["Fläche", w.flaeche + " m²"], ["Angebotsmiete kalt", U.euro(w.kalt)], ["Nebenkosten", U.euro(w.nk)]];
    return '<div class="blatt-huelle"><a class="blatt-schatten" href="#/wohnungen" aria-label="Schließen"></a>' +
      '<div class="blatt" role="dialog" aria-modal="true" aria-labelledby="akte-titel"><div class="griff"></div>' +
      '<div class="blatt-kopf"><div><h2 id="akte-titel">Wohnung ' + w.nr + '</h2><p class="text2">' + U.esc(w.hausName) + " · " + w.lage + "</p></div>" +
      '<a class="knopf-icon" href="#/wohnungen" aria-label="Schließen">' + U.icon("x") + "</a></div>" +
      '<dl class="daten">' + daten.map(function (d) { return "<dt>" + d[0] + "</dt><dd>" + d[1] + "</dd>"; }).join("") + "</dl>" +
      (f && f.status === "pruefbar" ? '<a class="zeile hervor" href="#/mietanpassungen"><span class="zeile-text">Mietanpassung möglich<small>+' + U.euro(f.plusMonat) + " im Monat</small></span>" + U.icon("chevron", "klein") + "</a>" : "") +
      (w.mieter ? '<h3 class="abschnitt">Zahlungen</h3><div class="zahlungen">' + punkte + '</div><p class="legende"><i class="zpunkt voll"></i>bezahlt <i class="zpunkt spaet"></i>verspätet <i class="zpunkt rot"></i>offen <i class="zpunkt leer"></i>im Abgleich</p>' : "") +
      '<h3 class="abschnitt">Dokumente</h3><div class="liste">' + doks + "</div>" +
      '<h3 class="abschnitt"><label for="notiz">Notiz</label></h3><textarea id="notiz" maxlength="2000" data-aktion="notiz-feld" data-id="' + w.id + '" placeholder="Was du dir zu dieser Wohnung merken willst">' + U.esc(c.z.notizen[w.id] || "") + "</textarea>" +
      '<button class="knopf voll" data-aktion="notiz" data-id="' + w.id + '">Notiz speichern</button></div></div>';
  }

  HO.ansichten.wohnungen = {
    titel: "Wohnungen",
    zeichne: function (c) {
      var k = c.k;
      var html = '<header class="kopf"><h1>Wohnungen</h1><p class="text2">' + k.wohnungen + " Wohnungen · " + k.vermietet + " vermietet · " + (k.wohnungen - k.vermietet) + " frei · " + c.d.haeuser.length + " Häuser</p></header>";
      html += '<div class="raster">' + c.d.haeuser.map(function (h) {
        var ws = c.d.wohnungen.filter(function (w) { return w.haus === h.id; });
        return '<section class="karte"><h2 class="karten-titel">' + U.esc(h.name) + '<small class="text3"> · ' + h.ort + " · " + ws.length + " Wohnungen</small></h2><div class=\"liste\">" + ws.map(function (w) {
          return '<a class="zeile" href="#/wohnungen/' + w.id + '"><span class="zeile-text">Wohnung ' + w.nr + "<small>" + (w.mieter ? U.esc(w.mieter) : "frei") + " · " + w.lage + "</small></span>" + status(w, k) + U.icon("chevron", "klein") + "</a>";
        }).join("") + "</div></section>";
      }).join("") + "</div>";
      var w = c.param && c.d.wohnungen.filter(function (x) { return x.id === c.param; })[0];
      if (w) html += akte(w, c);
      return html;
    },
    aktionen: {
      // speichert beim Verlassen des Felds, ohne neu zu zeichnen
      "notiz-feld": function (el, c) {
        var text = el.value.slice(0, 2000);
        if (text.trim()) c.z.notizen[el.dataset.id] = text; else delete c.z.notizen[el.dataset.id];
        HO.app.sichern();
        return false;
      },
      notiz: function (el, c) {
        var text = el.closest(".blatt").querySelector("textarea").value.slice(0, 2000);
        if (text.trim()) c.z.notizen[el.dataset.id] = text; else delete c.z.notizen[el.dataset.id];
        return "Notiz gespeichert";
      }
    }
  };
})(window.HO);
