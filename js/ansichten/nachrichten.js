(function (HO) {
  "use strict";
  var U = HO.ui;

  function name(c) { return c.z.name || "Ihre Vermieterfamilie"; }

  function detail(n, c) {
    var e = c.z.erledigt[n.id], w = c.d.wohnungen.filter(function (x) { return x.id === n.wohnung; })[0];
    var entwurf = c.z.entwuerfe[n.id] != null ? c.z.entwuerfe[n.id] : U.ersetzen(n.entwurf, { name: name(c) });
    return '<div class="blatt-huelle"><a class="blatt-schatten" href="#/nachrichten" aria-label="Schließen"></a>' +
      '<div class="blatt" role="dialog" aria-modal="true" aria-labelledby="n-titel"><div class="griff"></div>' +
      '<div class="blatt-kopf"><div><h2 id="n-titel">' + U.esc(n.betreff) + '</h2><p class="text2">' + U.esc(n.von) + " · Wohnung " + w.nr + " · " + U.esc(w.hausName) + "</p></div>" +
      '<a class="knopf-icon" href="#/nachrichten" aria-label="Schließen">' + U.icon("x") + "</a></div>" +
      '<blockquote class="nachricht">' + U.esc(n.text) + "</blockquote>" +
      '<h3 class="abschnitt">Kurzfassung</h3><p>' + U.esc(n.kurz) + "</p>" +
      (e ? '<h3 class="abschnitt">Antwort</h3><p class="status gut">' + U.icon("check", "klein") + "versendet (Demo) am " + U.datum(e.am) + '</p><div class="antwort">' + U.esc(e.wert) + "</div>"
        : '<h3 class="abschnitt"><label for="entwurf">Antwortentwurf</label></h3><textarea id="entwurf" data-aktion="entwurf" data-id="' + n.id + '" rows="8">' + U.esc(entwurf) + "</textarea>" +
          '<button class="knopf voll" data-aktion="freigeben" data-id="' + n.id + '">Freigeben</button>') +
      '<p class="fussnote">Simulierte KI: Der Entwurf ist vorformuliert. Es wird nichts verschickt.</p></div></div>';
  }

  HO.ansichten.nachrichten = {
    titel: "Nachrichten",
    zeichne: function (c) {
      var erl = c.z.erledigt, liste = c.k.nachrichten.slice().sort(function (a, b) {
        return (!!erl[a.id] - !!erl[b.id]) || (b.dringend - a.dringend) || (b.tag - a.tag);
      });
      var offen = c.k.nachrichtenOffen.length;
      var html = '<header class="kopf"><h1>Nachrichten</h1><p class="text2">' + (offen ? offen + (offen === 1 ? " Antwort" : " Antworten") + " zur Freigabe" : "Alles beantwortet") + "</p></header>";
      html += '<section class="karte"><div class="liste">' + liste.map(function (n) {
        var w = c.d.wohnungen.filter(function (x) { return x.id === n.wohnung; })[0], e = erl[n.id];
        return '<a class="zeile nachricht-zeile" href="#/nachrichten/' + n.id + '"><span class="zeile-text">' +
          (n.dringend && !e ? '<i class="punkt rot" aria-label="dringend"></i>' : "") + U.esc(n.von) + ' <span class="text3">· Wohnung ' + w.nr + "</span>" +
          "<strong>" + U.esc(n.betreff) + "</strong><small>" + U.esc(n.kategorie) + " · " + (e ? "versendet (Demo)" : U.vorTagen(c.k.tag - n.tag)) + "</small></span>" + U.icon("chevron", "klein") + "</a>";
      }).join("") + "</div></section>";
      var n = c.param && c.k.nachrichten.filter(function (x) { return x.id === c.param; })[0];
      if (n) html += detail(n, c);
      return html;
    },
    aktionen: {
      // speichern ohne Neuzeichnen, sonst verschwindet der Freigeben-Knopf unter dem Finger
      entwurf: function (el, c) { c.z.entwuerfe[el.dataset.id] = el.value.slice(0, 4000); HO.app.sichern(); return false; },
      freigeben: function (el, c) {
        var text = el.closest(".blatt").querySelector("textarea").value.trim().slice(0, 4000);
        if (!text) return false;
        c.z.entwuerfe[el.dataset.id] = text;
        c.erledige(el.dataset.id, text);
        location.hash = "#/nachrichten";
        return "Freigegeben. Demo, es wurde nichts verschickt";
      }
    }
  };
})(window.HO);
