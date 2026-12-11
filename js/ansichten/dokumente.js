(function (HO) {
  "use strict";
  var U = HO.ui;

  HO.ansichten.dokumente = {
    titel: "Dokumente",
    zeichne: function (c) {
      var k = c.k, erl = c.z.erledigt;
      var html = '<header class="kopf"><h1>Dokumente</h1><p class="text2">Digitale Wohnungsakten</p></header>';
      html += '<section class="karte"><span class="label">Wohnungsakten vollständig</span><span class="zahl">' + k.aktenVollstaendig + '<span class="von"> / ' + k.wohnungen + "</span></span>" +
        U.balken(k.aktenVollstaendig, k.wohnungen) +
        '<p class="text3">' + (k.vertraegeFehlen ? k.vertraegeFehlen + " Mietverträge fehlen noch digital" : "Alle Mietverträge sind digital") + "</p></section>";

      var liste = c.d.dokumenteFehlen.filter(function (x) { return !erl[x.id] || erl[x.id].am === c.heute; })
        .sort(function (a, b) { return a.tag - b.tag; });
      html += '<section class="karte"><h2 class="karten-titel">Fehlt noch digital</h2>' + (liste.length ? '<div class="liste">' + liste.map(function (x) {
        var ort = x.wohnung ? c.d.wohnungen.filter(function (w) { return w.id === x.wohnung; })[0] : null;
        var haus = c.d.haeuser.filter(function (h) { return h.id === (ort ? ort.haus : x.haus); })[0];
        var titel = ort ? "Wohnung " + ort.nr + " · " + x.art : x.art;
        return erl[x.id]
          ? '<div class="zeile"><span class="haken an' + (c.zuletzt === x.id ? " neu" : "") + '">' + U.icon("check") + '</span><span class="zeile-text">' + titel + "<small>abgelegt</small></span></div>"
          : '<div class="zeile"><span class="haken"></span><span class="zeile-text">' + titel + "<small>" + U.esc(haus.name) + "</small></span>" +
            '<button class="knopf zweit klein" data-aktion="digital" data-id="' + x.id + '">Digital</button></div>';
      }).join("") + "</div>" : '<p class="text2">Alle Akten sind vollständig.</p>') +
        '<p class="fussnote">In der Demo markierst du nur. Scans und Uploads kommen später.</p></section>';
      return html;
    },
    aktionen: {
      digital: function (el, c) {
        c.erledige(el.dataset.id);
        var x = c.d.dokumenteFehlen.filter(function (d) { return d.id === el.dataset.id; })[0];
        var rest = x.wohnung && c.d.dokumenteFehlen.filter(function (d) { return d.wohnung === x.wohnung && !c.z.erledigt[d.id]; }).length;
        return x.wohnung && !rest ? "Akte vollständig" : "Abgelegt";
      }
    }
  };
})(window.HO);
