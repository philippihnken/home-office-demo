(function (HO) {
  "use strict";
  var U = HO.ui;

  HO.ansichten.aufgaben = {
    titel: "Aufgaben",
    zeichne: function (c) {
      var a = c.a;
      var html = '<header class="kopf"><h1>Aufgaben</h1><p class="text2">' + U.datumLang(c.heute) + "</p></header>";

      if (a.feiern) {
        html += '<section class="karte feier">' + U.icon("check", "gross") + "<div><h2>You did it" + (c.z.name ? ", " + U.esc(c.z.name) : "") +
          '</h2><p class="text2">Alles für heute erledigt. Der Rest des Tages gehört dir.</p></div></section>';
      }

      html += '<section class="karte"><div class="fortschritt-kopf"><span>' + (a.gesamt ? a.erledigt + " von " + a.gesamt + " erledigt" : "Heute ist nichts offen") +
        '</span><span class="min">noch ' + a.restMin + " Min</span></div>" + U.balken(a.erledigt, a.gesamt) + "</section>";

      if (a.zeilen.length) {
        html += '<section class="karte"><h2 class="karten-titel">Aus deinen Bereichen</h2><div class="liste">' + a.zeilen.map(function (x) {
          var fertig = !x.offen;
          return '<a class="zeile" href="' + x.ziel + '"><span class="haken' + (fertig ? " an" : "") + '">' + (fertig ? U.icon("check") : "") + "</span>" +
            '<span class="zeile-text">' + x.titel + "<small>" + (fertig ? x.fertig + " erledigt" : x.offen + " offen" + (x.fertig ? " · " + x.fertig + " erledigt" : "")) + "</small></span>" +
            (fertig ? "" : '<span class="min">' + x.min + " Min</span>") + U.icon("chevron", "klein") + "</a>";
        }).join("") + "</div></section>";
      }

      html += '<section class="karte"><h2 class="karten-titel">Meine Liste</h2><div class="liste">' + a.eigene.map(function (e) {
        var fertig = !!e.erledigtAm;
        return '<div class="zeile"><button class="haken' + (fertig ? " an" : "") + (c.zuletzt === e.id ? " neu" : "") + '" data-aktion="umschalten" data-id="' + e.id + '" aria-label="' + (fertig ? "Wieder öffnen" : "Erledigt") + '" aria-pressed="' + fertig + '">' + (fertig ? U.icon("check") : "") + "</button>" +
          '<span class="zeile-text' + (fertig ? " erledigt" : "") + '">' + U.esc(e.text) + (e.erstellt < c.heute && !fertig ? "<small>seit " + U.datumKurz(e.erstellt) + "</small>" : "") + "</span>" +
          '<span class="min">' + e.min + " Min</span>" +
          '<button class="knopf-icon" data-aktion="loeschen" data-id="' + e.id + '" aria-label="Löschen">' + U.icon("muell") + "</button></div>";
      }).join("") + "</div>" +
        '<form class="neue-aufgabe" data-aktion="neu"><input type="text" maxlength="120" placeholder="Neue Aufgabe" aria-label="Neue Aufgabe" required>' +
        '<select aria-label="Minuten"><option value="3">3 Min</option><option value="5" selected>5 Min</option><option value="10">10 Min</option><option value="15">15 Min</option></select>' +
        '<button class="knopf" type="submit" aria-label="Hinzufügen">' + U.icon("plus") + "</button></form></section>";
      return html;
    },
    aktionen: {
      umschalten: function (el, c) {
        var e = c.z.eigene.filter(function (x) { return x.id === el.dataset.id; })[0];
        if (!e) return false;
        e.erledigtAm = e.erledigtAm ? null : c.heute;
        if (e.erledigtAm) c.markiere(e.id);
        return e.erledigtAm ? "Nice. Eine Sache weniger" : undefined;
      },
      loeschen: function (el, c) {
        c.z.eigene = c.z.eigene.filter(function (x) { return x.id !== el.dataset.id; });
        return "Aufgabe gelöscht";
      },
      neu: function (form, c) {
        var text = form.querySelector("input").value.trim().slice(0, 120);
        if (!text) return false;
        c.z.eigene.push({ id: "e" + Date.now(), text: text, min: +form.querySelector("select").value, erstellt: c.heute, erledigtAm: null });
        return "Aufgabe hinzugefügt";
      }
    }
  };
})(window.HO);
