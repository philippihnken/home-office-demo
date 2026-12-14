(function (HO) {
  "use strict";
  var U = HO.ui;
  var filter = ""; // nur für diese Sitzung, leer = alle

  function auswahl(c, aktion, wert, leer, extra) {
    return '<select class="wer" data-aktion="' + aktion + '"' + extra + '><option value="">' + leer + "</option>" +
      c.d.personen.map(function (p) { return "<option" + (p === wert ? " selected" : "") + ">" + p + "</option>"; }).join("") + "</select>";
  }
  function wer(c, id) { return auswahl(c, "zuteilen", c.z.zuteilung[id], "Offen", ' data-id="' + id + '" aria-label="Wer übernimmt"'); }

  HO.ansichten.aufgaben = {
    titel: "Aufgaben",
    zeichne: function (c) {
      var a = c.a;
      var html = '<header class="kopf"><h1>Aufgaben</h1><p class="text2">' + U.datumLang(c.heute) + "</p>" +
        auswahl(c, "filter", filter, "Alle", ' aria-label="Aufgaben zeigen für"') + "</header>";
      var sicht = function (id) { return !filter || c.z.zuteilung[id] === filter; };

      if (a.feiern) {
        html += '<section class="karte feier">' + U.icon("check", "gross") + "<div><h2>You did it" +
          '</h2><p class="text2">Alles für heute erledigt. Der Rest des Tages gehört dir.</p></div></section>';
      }

      html += '<section class="karte"><div class="fortschritt-kopf"><span>' + (a.gesamt ? a.erledigt + " von " + a.gesamt + " erledigt" : "Heute ist nichts offen") +
        '</span><span class="min">noch ' + a.restMin + " Min</span></div>" + U.balken(a.erledigt, a.gesamt) + "</section>";

      var zeilen = a.zeilen.filter(function (x) { return sicht(x.id); });
      if (zeilen.length) {
        html += '<section class="karte"><h2 class="karten-titel">Aus deinen Bereichen</h2><div class="liste">' + zeilen.map(function (x) {
          var fertig = !x.offen;
          return '<div class="zeile-wer"><a class="zeile" href="' + x.ziel + '"><span class="haken' + (fertig ? " an" : "") + '">' + (fertig ? U.icon("check") : "") + "</span>" +
            '<span class="zeile-text">' + x.titel + "<small>" + (fertig ? x.fertig + " erledigt" : x.offen + " offen" + (x.fertig ? " · " + x.fertig + " erledigt" : "")) + "</small></span>" +
            (fertig ? "" : '<span class="min">' + x.min + " Min</span>") + U.icon("chevron", "klein") + "</a>" + wer(c, x.id) + "</div>";
        }).join("") + "</div></section>";
      }

      html += '<section class="karte"><h2 class="karten-titel">Meine Liste</h2><div class="liste">' + a.eigene.filter(function (e) { return sicht(e.id); }).map(function (e) {
        var fertig = !!e.erledigtAm;
        return '<div class="zeile-wer"><div class="zeile"><button class="haken' + (fertig ? " an" : "") + (c.zuletzt === e.id ? " neu" : "") + '" data-aktion="umschalten" data-id="' + e.id + '" aria-label="' + (fertig ? "Wieder öffnen" : "Erledigt") + '" aria-pressed="' + fertig + '">' + (fertig ? U.icon("check") : "") + "</button>" +
          '<span class="zeile-text' + (fertig ? " erledigt" : "") + '">' + U.esc(e.text) + (e.erstellt < c.heute && !fertig ? "<small>seit " + U.datumKurz(e.erstellt) + "</small>" : "") + "</span>" +
          '<span class="min">' + e.min + " Min</span>" +
          '<button class="knopf-icon" data-aktion="loeschen" data-id="' + e.id + '" aria-label="Löschen">' + U.icon("muell") + "</button></div>" + wer(c, e.id) + "</div>";
      }).join("") + "</div>" +
        '<form class="neue-aufgabe" data-aktion="neu"><input type="text" maxlength="120" placeholder="Neue Aufgabe" aria-label="Neue Aufgabe" required>' +
        '<select aria-label="Minuten"><option value="3">3 Min</option><option value="5" selected>5 Min</option><option value="10">10 Min</option><option value="15">15 Min</option></select>' +
        '<button class="knopf" type="submit" aria-label="Hinzufügen">' + U.icon("plus") + "</button></form></section>";
      return html;
    },
    aktionen: {
      filter: function (el) { filter = el.value; },
      zuteilen: function (el, c) {
        if (el.value) c.z.zuteilung[el.dataset.id] = el.value; else delete c.z.zuteilung[el.dataset.id];
        return el.value ? "Übernimmt " + el.value : "Wieder offen";
      },
      umschalten: function (el, c) {
        var e = c.z.eigene.filter(function (x) { return x.id === el.dataset.id; })[0];
        if (!e) return false;
        e.erledigtAm = e.erledigtAm ? null : c.heute;
        if (e.erledigtAm) c.markiere(e.id);
        return e.erledigtAm ? "Nice. Eine Sache weniger" : undefined;
      },
      loeschen: function (el, c) {
        delete c.z.zuteilung[el.dataset.id];
        c.z.eigene = c.z.eigene.filter(function (x) { return x.id !== el.dataset.id; });
        return "Aufgabe gelöscht";
      },
      neu: function (form, c) {
        var text = form.querySelector("input").value.trim().slice(0, 120);
        if (!text) return false;
        var id = "e" + Date.now();
        if (filter) c.z.zuteilung[id] = filter;
        c.z.eigene.push({ id: id, text: text, min: +form.querySelector("select").value, erstellt: c.heute, erledigtAm: null });
        return "Aufgabe hinzugefügt";
      }
    }
  };
})(window.HO);
