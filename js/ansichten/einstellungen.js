(function (HO) {
  "use strict";
  var U = HO.ui;
  var MAX_FOTOS = 10;

  function option(wert, titel, unter, muster, gewaehlt) {
    return '<label class="zeile wahl"><input type="radio" name="thema" value="' + wert + '" data-aktion="thema"' + (gewaehlt ? " checked" : "") + ">" +
      muster + '<span class="zeile-text">' + titel + (unter ? "<small>" + unter + "</small>" : "") + "</span>" +
      '<span class="radio" aria-hidden="true"></span></label>';
  }

  HO.ansichten.einstellungen = {
    titel: "Einstellungen",
    zeichne: function (c) {
      var z = c.z, wahl = z.thema || "auto", heuteThema = U.themaWaehlen({ thema: "auto", fotosRotation: z.fotosRotation }, c.heute, c.fotos);
      var html = '<header class="kopf"><h1>Einstellungen</h1></header>';

      html += '<form class="karte" data-aktion="name"><label class="karten-titel" for="name-e">Dein Name</label>' +
        '<div class="eingabe-reihe"><input id="name-e" type="text" maxlength="40" autocomplete="given-name" value="' + U.esc(z.name || "") + '" placeholder="Vorname">' +
        '<button class="knopf" type="submit">Speichern</button></div></form>';

      html += '<section class="karte"><h2 class="karten-titel">Design</h2><div class="liste">' +
        option("auto", "Jeden Tag ein anderes", "heute: " + heuteThema.name, '<span class="muster auto"></span>', wahl === "auto") +
        U.THEMEN.map(function (t) {
          var bild = t.bild ? 'url("bilder/themen/' + t.id + '.jpg") center/cover, ' : "";
          return option(t.id, t.name, t.id === "christmas" ? "automatisch vom 1. bis 26. Dezember" : "", '<span class="muster" style="background:' + bild + "linear-gradient(" + t.v1 + "," + t.v2 + ')"><i style="background:' + t.akzent + '"></i></span>', wahl === t.id);
        }).join("") +
        c.fotos.map(function (f, i) {
          return '<div class="foto-zeile">' + option("foto:" + f.id, "Eigenes Foto " + (i + 1), "", '<span class="muster" style="background:url(' + f.url + ') center/cover"></span>', wahl === "foto:" + f.id) +
            '<button class="knopf-icon" data-aktion="foto-weg" data-id="' + f.id + '" aria-label="Foto ' + (i + 1) + ' entfernen">' + U.icon("muell") + "</button></div>";
        }).join("") + "</div>" +
        (c.fotos.length < MAX_FOTOS
          ? '<label class="knopf zweit voll datei">' + U.icon("bild", "klein") + 'Eigenes Foto hinzufügen<input type="file" accept="image/*" data-aktion="foto-neu"></label>'
          : '<p class="text3">Höchstens ' + MAX_FOTOS + " eigene Fotos.</p>") +
        '<label class="zeile schalter"><span class="zeile-text">Eigene Fotos im täglichen Wechsel<small>außer in der Weihnachtszeit</small></span><input type="checkbox" role="switch" data-aktion="rotation"' + (z.fotosRotation ? " checked" : "") + "></label>" +
        '<label class="zeile schalter"><span class="zeile-text">Effekte reduzieren<small>keine Animationen</small></span><input type="checkbox" role="switch" data-aktion="ruhig"' + (z.ruhig ? " checked" : "") + "></label>" +
        "</section>";

      html += '<section class="karte anleitung"><h2 class="karten-titel">Auf den Home-Bildschirm</h2>' +
        '<p class="text2">So öffnet sich die Hausverwaltung auf dem iPhone wie eine eigene App, auch ohne Internet.</p>' +
        "<ol><li>Seite in Safari öffnen.</li><li>Auf Teilen " + U.icon("teilen", "inline") + " tippen. Unter iOS 26 steckt es eventuell im Menü •••.</li>" +
        "<li>„Zum Home-Bildschirm“ wählen.</li><li>Unter iOS 26 „Als Web-App öffnen“ eingeschaltet lassen.</li><li>„Hinzufügen“ tippen.</li></ol>" +
        '<p class="text3">Danach die App einmal mit Internet öffnen, dann läuft sie auch offline. Die App hat einen eigenen Speicher: Deinen Namen gibst du dort einmal neu ein.</p></section>';

      html += '<section class="karte"><h2 class="karten-titel">Über die Demo</h2>' +
        '<p class="text2">Alle Wohnungen, Mieter und Beträge sind erfunden. Alles, was du hier tust, bleibt auf diesem Gerät. Es werden keine Nachrichten verschickt und keine Zahlungen ausgelöst.</p>' +
        '<button class="knopf zweit voll" data-aktion="zuruecksetzen">Demo neu starten</button>' +
        '<p class="fussnote">Setzt Aufgaben und Häkchen auf Anfang. Name, Design und Fotos bleiben.</p></section>';
      return html;
    },
    aktionen: {
      thema: function (el, c) { c.z.thema = el.value; },
      rotation: function (el, c) { c.z.fotosRotation = el.checked; },
      ruhig: function (el, c) { c.z.ruhig = el.checked; },
      zuruecksetzen: function () {
        if (!confirm("Demo neu starten? Alle Häkchen und eigenen Aufgaben gehen zurück auf Anfang.")) return false;
        HO.app.zuruecksetzen();
        location.hash = "#/start";
        return "Demo neu gestartet";
      },
      "foto-weg": function (el, c) {
        var id = el.dataset.id;
        HO.speicher.fotoLoeschen(id).then(HO.app.fotosLaden).then(function () {
          var z = HO.app.zustand();
          if (z.thema === "foto:" + id) z.thema = "auto";
          HO.app.neu("Foto entfernt");
        }).catch(function (err) { console.error(err); U.toast("Das Foto konnte nicht entfernt werden"); });
        return false;
      },
      "foto-neu": function (el, c) {
        var datei = el.files && el.files[0];
        if (!datei) return false;
        if (!/^image\//.test(datei.type)) { U.toast("Bitte ein Foto wählen"); return false; }
        U.toast("Foto wird vorbereitet");
        U.verkleinern(datei).then(function (blob) {
          var id = "f" + Date.now();
          return HO.speicher.fotoSpeichern({ id: id, blob: blob, erstellt: Date.now() }).then(function () {
            HO.app.zustand().thema = "foto:" + id;
            return HO.app.fotosLaden();
          });
        }).then(function () { HO.app.neu("Foto ist jetzt dein Hintergrund"); })
          .catch(function (err) { console.error(err); U.toast("Das Foto konnte nicht gespeichert werden"); });
        return false;
      }
    }
  };
})(window.HO);
