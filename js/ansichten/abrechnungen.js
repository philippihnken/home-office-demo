(function (HO) {
  "use strict";
  var U = HO.ui;

  HO.ansichten.abrechnungen = {
    titel: "Abrechnungen",
    zeichne: function (c) {
      var k = c.k, nk = k.nebenkosten, erl = c.z.erledigt, arten = c.d.belegarten.length;
      var html = '<header class="kopf"><h1>Abrechnungen</h1><p class="text2">Nebenkosten ' + nk.jahr + "</p></header>";

      html += '<section class="karte frist"><span class="label">Frist</span><span class="zahl">' + nk.tage + '<span class="von"> Tage</span></span>' +
        '<p>Zugang beim Mieter bis ' + U.datum(nk.frist) + '</p><p class="text3">Einige Tage vorher versenden, damit die Abrechnung rechtzeitig ankommt.</p>' +
        '<div class="fortschritt-kopf"><span>' + k.haeuserBereit + " von " + c.d.haeuser.length + ' Häusern mit vollständigen Belegen</span></div>' + U.balken(k.haeuserBereit, c.d.haeuser.length) + "</section>";

      html += '<div class="raster">' + c.d.haeuser.map(function (h) {
        var fehlen = c.d.belegeFehlen.filter(function (b) { return b.haus === h.id; });
        var offen = fehlen.filter(function (b) { return !erl[b.id]; });
        return '<section class="karte"><div class="karte-kopf"><h2 class="karten-titel">' + U.esc(h.name) + "</h2>" +
          (offen.length ? '<span class="status">' + offen.length + " " + (offen.length === 1 ? "Beleg fehlt" : "Belege fehlen") + "</span>" : '<span class="status gut">' + U.icon("check", "klein") + "Belege vollständig</span>") + "</div>" +
          '<p class="text3">' + (arten - offen.length) + " von " + arten + " Belegen da</p>" +
          (fehlen.length ? '<div class="liste">' + fehlen.map(function (b) {
            return erl[b.id]
              ? '<div class="zeile"><span class="haken an' + (c.zuletzt === b.id ? " neu" : "") + '">' + U.icon("check") + '</span><span class="zeile-text">' + b.art + "<small>erhalten am " + U.datumKurz(erl[b.id].am) + "</small></span></div>"
              : '<div class="zeile"><span class="haken"></span><span class="zeile-text">' + b.art + "<small>fehlt</small></span>" +
                '<button class="knopf zweit klein" data-aktion="beleg" data-id="' + b.id + '">Erhalten</button></div>';
          }).join("") + "</div>" : "") + "</section>";
      }).join("") + "</div>";

      html += '<section class="karte"><h2 class="karten-titel">Weitere Fristen</h2><div class="liste">' + k.fristen.map(function (f) {
        return '<div class="zeile"><span class="zeile-text">' + U.esc(f.titel) + "<small>" + U.esc(f.detail) + " " + U.datum(f.datum) + '</small></span><span class="min">' + U.inTagen(f.tage) + "</span></div>";
      }).join("") + '</div><p class="fussnote">Vereinfachte Fristen, keine Rechtsberatung.</p></section>';
      return html;
    },
    aktionen: {
      beleg: function (el, c) {
        c.erledige(el.dataset.id);
        var b = c.d.belegeFehlen.filter(function (x) { return x.id === el.dataset.id; })[0];
        var rest = c.d.belegeFehlen.filter(function (x) { return x.haus === b.haus && !c.z.erledigt[x.id]; }).length;
        return rest ? "Beleg abgehakt" : "Alle Belege da, Abrechnung kann erstellt werden";
      }
    }
  };
})(window.HO);
