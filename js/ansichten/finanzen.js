(function (HO) {
  "use strict";
  var U = HO.ui, R = HO.regeln;

  HO.ansichten.finanzen = {
    titel: "Finanzen",
    zeichne: function (c) {
      var z = c.k.zahlungen, ws = R.vermietet(c.d);
      var monatName = U.monat(z.mietmonat).split(" ")[0];
      var html = '<header class="kopf"><h1>Finanzen</h1><p class="text2">Mietmonat ' + U.monat(z.mietmonat) + "</p></header>";

      html += '<section class="karte"><div class="soll-ist"><div><span class="label">Soll</span><span class="zahl">' + U.euro(z.soll) + "</span></div>" +
        '<div><span class="label">Ist</span><span class="zahl">' + U.euro(z.ist) + "</span></div></div>" +
        '<div class="fortschritt-kopf"><span>' + z.bezahlt + " von " + z.vermietet + ' Mieten eingegangen</span><span class="min">' + U.euro(z.soll - z.ist) + " offen</span></div>" +
        U.balken(z.bezahlt, z.vermietet) + "</section>";

      html += '<section class="karte"><h2 class="karten-titel">Offene Forderungen</h2>' + (z.forderungen.length ? '<div class="liste">' + z.forderungen.map(function (f) {
        return '<a class="zeile" href="#/wohnungen/' + f.w.id + '"><span class="zeile-text">Wohnung ' + f.w.nr + " · " + U.esc(f.w.mieter) + "<small>" +
          (f.verzug ? f.verzug + " Tage Verzug" : "fällig am 3.") + (f.imAbgleich ? " · Zahlung im Abgleich" : "") + '</small></span><span class="betrag"><i class="punkt rot"></i>' + U.euro(f.betrag) + "</span>" + U.icon("chevron", "klein") + "</a>";
      }).join("") + "</div>" : '<p class="text2">Keine offenen Forderungen.</p>') + "</section>";

      html += '<section class="karte"><h2 class="karten-titel">Zahlungsabgleich</h2>';
      if (!z.offeneUmsaetze.length) html += '<p class="text2">Alle Umsätze sind zugeordnet.</p>';
      html += z.offeneUmsaetze.map(function (u) {
        var v = R.vorschlag(u, c.d.wohnungen);
        var vw = v && ws.filter(function (w) { return w.id === v.wohnung; })[0];
        return '<div class="umsatz"><div class="umsatz-kopf"><span class="zeile-text">' + U.esc(u.auftraggeber) + "<small>" +
          U.esc(U.ersetzen(u.zweck, { monat: monatName })) + " · " + U.vorTagen(c.k.tag - u.tag) + '</small></span><span class="betrag">' + U.euro(u.betrag) + "</span></div>" +
          (vw ? '<p class="vorschlag">Vorschlag: Wohnung ' + vw.nr + " · " + U.esc(vw.mieter) + ' <span class="text3">· ' + (v.sicher ? "Name und Betrag passen" : "bitte prüfen") + "</span></p>" : '<p class="vorschlag text3">Kein Vorschlag, bitte selbst zuordnen</p>') +
          '<div class="knopf-reihe">' + (vw ? '<button class="knopf" data-aktion="zuordnen" data-id="' + u.id + '" data-wert="' + vw.id + '">Übernehmen</button>' : "") +
          '<select data-aktion="auswahl" data-id="' + u.id + '" aria-label="Andere Wohnung wählen"><option value="">' + (vw ? "Andere" : "Wohnung wählen") + "</option>" +
          ws.map(function (w) { return '<option value="' + w.id + '">Wohnung ' + w.nr + " · " + U.esc(w.nachname) + "</option>"; }).join("") + "</select></div></div>";
      }).join("");
      if (z.heuteZugeordnet.length) {
        html += '<div class="liste zugeordnet">' + z.heuteZugeordnet.map(function (u) {
          var w = c.d.wohnungen.filter(function (x) { return x.id === c.z.erledigt[u.id].wert; })[0];
          return '<div class="zeile"><span class="haken an' + (c.zuletzt === u.id ? " neu" : "") + '">' + U.icon("check") + '</span><span class="zeile-text">' + U.esc(u.auftraggeber) + "<small>zugeordnet zu Wohnung " + w.nr + '</small></span><span class="betrag">' + U.euro(u.betrag) + "</span>" +
            '<button class="knopf-icon" data-aktion="zuruecknehmen" data-id="' + u.id + '" aria-label="Zuordnung zurücknehmen" title="Rückgängig">' + U.icon("x") + "</button></div>";
        }).join("") + "</div>";
      }
      html += '<p class="fussnote">Simulierte Kontoumsätze. Es gibt keine Verbindung zu einer Bank.</p></section>';
      return html;
    },
    aktionen: {
      zuordnen: function (el, c) { c.erledige(el.dataset.id, el.dataset.wert); return "Zugeordnet"; },
      zuruecknehmen: function (el, c) { delete c.z.erledigt[el.dataset.id]; return "Zuordnung zurückgenommen"; },
      auswahl: function (el, c) { if (!el.value) return false; c.erledige(el.dataset.id, el.value); return "Zugeordnet"; }
    }
  };
})(window.HO);
