(function (HO) {
  "use strict";
  var U = HO.ui, R = HO.regeln;

  function aufgabeZeile(x) {
    if (x.eigene) {
      return '<a class="zeile" href="#/aufgaben"><span class="zeile-text">' + U.esc(x.text) + '</span><span class="min">' + x.min + " Min</span>" + U.icon("chevron", "klein") + "</a>";
    }
    return '<a class="zeile" href="' + x.ziel + '"><span class="zeile-text">' + x.titel + "<small>" + x.offen + ' offen</small></span><span class="min">' + x.min + " Min</span>" + U.icon("chevron", "klein") + "</a>";
  }

  HO.ansichten.start = {
    titel: "Start",
    zeichne: function (c) {
      var k = c.k, a = c.a, z = c.z, zahl = k.zahlungen;
      var name = z.name ? ", " + U.esc(z.name) : "";
      var html = '<header class="held">' +
        '<p class="held-datum">' + U.datumLang(c.heute) + "</p>" +
        '<h1 class="gruss">' + R.gruss(new Date().getHours()) + name + "</h1>" +
        '<p class="spruch">' + U.esc(R.spruch(c.heute, HO.sprueche)) + "</p></header>";

      if (R.installHinweis(navigator.userAgent, navigator.standalone) && !z.hinweisWeg) {
        html += '<section class="karte hinweis"><div><h2 class="karten-titel">Auf den Home-Bildschirm</h2>' +
          '<p class="text2">Teilen ' + U.icon("teilen", "inline") + ' → „Zum Home-Bildschirm“. Dann öffnet sich die Hausverwaltung wie eine App.</p>' +
          '<a class="link" href="#/einstellungen">Anleitung</a></div>' +
          '<button class="knopf-icon" data-aktion="hinweis-zu" aria-label="Hinweis schließen">' + U.icon("x") + "</button></section>";
      }

      if (!z.name) {
        html += '<form class="karte namensfrage" data-aktion="name"><label for="name-start" class="karten-titel">Wie darf ich dich nennen?</label>' +
          '<div class="eingabe-reihe"><input id="name-start" type="text" autocomplete="given-name" maxlength="40" placeholder="Vorname">' +
          '<button class="knopf" type="submit">Speichern</button></div></form>';
      }

      var offen = a.zeilen.filter(function (x) { return x.offen; })
        .concat(a.eigene.filter(function (e) { return !e.erledigtAm; }).map(function (e) { return { eigene: true, text: e.text, min: e.min }; }));
      html += '<section class="karte fokus">' +
        '<div class="fokus-kopf"><a href="#/aufgaben" class="ring-link" aria-label="Zu den Aufgaben">' + U.ring(a.erledigt, a.gesamt, a.restMin) + "</a>" +
        '<div><h2 class="karten-titel">Today\'s Focus</h2><p class="text2">' +
        (a.gesamt === 0 ? "Heute ist nichts offen. Enjoy" : a.feiern ? "Alles erledigt. Enjoy your day" : a.erledigt + " von " + a.gesamt + " erledigt") +
        "</p></div></div>" +
        (offen.length ? '<div class="liste">' + offen.slice(0, 3).map(aufgabeZeile).join("") + "</div>" : "") +
        '<a class="knopf zweit voll" href="#/aufgaben">Alle Aufgaben</a></section>';

      var frist = k.fristen[0];
      var dringend = k.nachrichtenOffen.filter(function (n) { return n.dringend; }).length;
      html += '<section class="kacheln">' +
        '<a class="karte kachel" href="#/finanzen"><span class="label">Mieteingänge</span><span class="zahl">' + zahl.bezahlt + '<span class="von"> / ' + zahl.vermietet + "</span></span>" +
        '<span class="unter">' + (zahl.forderungen.length ? '<i class="punkt rot"></i>' + zahl.forderungen.length + " offen" : "alle eingegangen") + "</span></a>" +
        '<a class="karte kachel" href="#/nachrichten"><span class="label">Nachrichten</span><span class="zahl">' + k.nachrichtenOffen.length + "</span>" +
        '<span class="unter">' + (dringend ? '<i class="punkt rot"></i>' + dringend + " dringend" : "zur Freigabe") + "</span></a>" +
        '<a class="karte kachel" href="#/abrechnungen"><span class="label">Nächste Frist</span><span class="zahl">' + frist.tage + '<span class="von"> Tage</span></span>' +
        '<span class="unter">' + U.esc(frist.titel.replace("Nebenkostenabrechnung", "Nebenkosten")) + "</span></a>" +
        '<a class="karte kachel" href="#/mietanpassungen"><span class="label">Potenzial</span><span class="zahl">' + U.euro(k.potenzial) + "</span>" +
        '<span class="unter">pro Jahr · ' + k.pruefbar + " Fälle</span></a></section>";

      html += '<section class="karte fortschritt"><h2 class="karten-titel">Fortschritte</h2>' +
        '<a class="fortschritt-zeile" href="#/dokumente"><span>Wohnungsakten digital</span><span class="wert">' + k.aktenVollstaendig + " von " + k.wohnungen + "</span>" + U.balken(k.aktenVollstaendig, k.wohnungen) + "</a>" +
        '<a class="fortschritt-zeile" href="#/abrechnungen"><span>Abrechnungen ' + k.nebenkosten.jahr + ' bereit</span><span class="wert">' + k.haeuserBereit + " von " + c.d.haeuser.length + "</span>" + U.balken(k.haeuserBereit, c.d.haeuser.length) + "</a></section>";
      return html;
    },
    aktionen: {}
  };
})(window.HO);
