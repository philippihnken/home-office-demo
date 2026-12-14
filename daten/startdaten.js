/*
 * Fiktive Startdaten. Alle Namen, Adressen und Beträge sind erfunden.
 * "tag" = Tag nach dem ersten Öffnen, ab dem ein Vorgang erscheint (14-Tage-Vorrat, Tag 0 bis 13).
 * "{monat}" und "{name}" werden beim Anzeigen ersetzt.
 */
(function (HO) {
  "use strict";

  var haeuser = [
    { id: "h1", ort: "26121 Ostfeld", name: "Lindenallee 4", vergleichQm: 9.8 },
    { id: "h2", ort: "26122 Ostfeld", name: "Am Mühlenteich 11", vergleichQm: 10.4 },
    { id: "h3", ort: "26122 Ostfeld", name: "Gartenweg 7", vergleichQm: 9.2 },
    { id: "h4", ort: "26123 Ostfeld", name: "Kastanienhof 2", vergleichQm: 11.0 },
    { id: "h5", ort: "26125 Ostfeld", name: "Brunnenstraße 19", vergleichQm: 9.5 },
    { id: "h6", ort: "26188 Siel am Deich", name: "Am Deich 3", vergleichQm: 10.0 },
    { id: "h7", ort: "26125 Ostfeld", name: "Rosenstraße 15", vergleichQm: 8.9 }
  ];

  // Nr, Haus, Lage, m², Kaltmiete, Nebenkosten, Mieter (Nachname, Vorname), seit, Mietart, letzte Erhöhung nach § 558, Miete vor 3 Jahren
  var W = [
    [1, "h1", "EG links", 58, 575, 140, "Berger, Anna", "2016-04-01", "standard", "2024-04-01", 545],
    [2, "h1", "EG rechts", 58, 544, 140, "Hoffmann, Klaus", "2014-05-01", "standard", "2023-01-01", 520],
    [3, "h1", "1. OG links", 64, 640, 155, "Yilmaz, Emre", "2019-08-01", "standard", "2024-08-01", 600],
    [4, "h1", "1. OG rechts", 64, 635, 155, "Neumann, Sabine", "2020-02-01", "standard", "2025-02-01", 600],
    [5, "h1", "2. OG links", 64, 590, 155, "Schäfer, Tim", "2021-06-01", "standard", "2026-06-01", 560],
    [6, "h1", "2. OG rechts", 46, 470, 115, "Krüger, Lena", "2022-10-01", "standard", null, 470],
    [7, "h2", "EG links", 56, 595, 135, "Lange, Peter", "2018-03-01", "standard", "2023-03-01", 560],
    [8, "h2", "EG rechts", 64, 545, 150, "Wagner, Familie", "2016-07-01", "standard", "2024-09-01", 480],
    [9, "h2", "1. OG links", 72, 720, 170, "Schmitt, Julia", "2023-01-01", "staffel", null, 690],
    [10, "h2", "1. OG rechts", 56, 600, 135, "Köhler, Dirk", "2021-04-01", "standard", "2025-04-01", 570],
    [11, "h2", "Dachgeschoss", 52, 523, 125, "Frank, Marie", "2017-11-01", "standard", "2023-04-01", 500],
    [12, "h3", "EG links", 68, 640, 165, "Sommer, Jonas", "2019-05-01", "standard", "2024-05-01", 610],
    [13, "h3", "EG rechts", 68, 630, 165, "Busch, Helga", "2015-10-01", "standard", "2023-10-01", 600],
    [14, "h3", "1. OG links", 60, 565, 145, "Pohl, Andreas", "2020-09-01", "standard", "2025-09-01", 540],
    [15, "h3", "1. OG rechts", 78, 600, 185, "Vogel, Familie", "2012-06-01", "standard", "2024-07-01", 535],
    [16, "h3", "Dachgeschoss", 45, 430, 110, "Arslan, Deniz", "2023-05-01", "standard", null, 430],
    [17, "h4", "Erdgeschoss", 62, 690, 150, "Ludwig, Petra", "2019-01-01", "standard", "2024-01-01", 650],
    [18, "h4", "1. OG", 62, 700, 150, "Kaya, Familie", "2021-08-01", "standard", "2025-08-01", 660],
    [19, "h4", "2. OG", 55, 578, 135, "Brandt, Ole", "2016-02-01", "standard", "2023-08-01", 560],
    [20, "h4", "Dachgeschoss", 48, 545, 120, "Engel, Carla", "2022-04-01", "index", null, 500],
    [21, "h5", "Erdgeschoss", 54, 520, 130, "Jansen, Rolf", "2018-06-01", "standard", "2023-06-01", 495],
    [22, "h5", "1. OG", 54, 525, 130, "Otto, Svenja", "2020-11-01", "standard", "2025-11-01", 500],
    [23, "h5", "2. OG", 54, 530, 130, "Haas, Ingrid", "2021-03-01", "standard", "2024-03-01", 500],
    [24, "h5", "Dachgeschoss", 70, 630, 165, "Simon, Familie", "2013-09-01", "standard", "2023-02-01", 600],
    [25, "h6", "EG links", 58, 590, 140, "Peters, Hanna", "2017-05-01", "standard", "2024-05-01", 560],
    [26, "h6", "EG rechts", 58, 575, 140, "Graf, Leon", "2022-09-01", "index", null, 550],
    [27, "h6", "OG links", 61, 620, 145, null, null, "standard", null, null],
    [28, "h6", "OG rechts", 61, 615, 145, "Roth, Familie", "2019-12-01", "standard", "2024-12-01", 585],
    [29, "h7", "Erdgeschoss", 60, 512, 140, "Albrecht, Walter", "2011-04-01", "standard", "2022-11-01", 490],
    [30, "h7", "1. OG", 60, 540, 140, "Seidel, Nina", "2018-10-01", "standard", "2023-10-01", 515],
    [31, "h7", "2. OG", 66, 561, 155, "Winter, Paul", "2014-08-01", "standard", "2023-05-01", 540],
    [32, "h7", "Dachgeschoss", 44, 405, 105, "Lorenz, Mia", "2024-02-01", "standard", null, 405]
  ];

  var wohnungen = W.map(function (r) {
    var haus = haeuser.filter(function (h) { return h.id === r[1]; })[0];
    var teile = r[6] ? r[6].split(", ") : null;
    return {
      id: "w" + r[0], nr: r[0], haus: r[1], hausName: haus.name, lage: r[2], flaeche: r[3],
      kalt: r[4], nk: r[5], warm: r[4] + r[5],
      mieter: teile ? teile[1] + " " + teile[0] : null, nachname: teile ? teile[0] : null,
      seit: r[7], mietart: r[8], letzteErhoehung: r[9], mieteVor3J: r[10], vergleichQm: haus.vergleichQm
    };
  });

  HO.startdaten = {
    haeuser: haeuser,
    wohnungen: wohnungen,

    // Miete dieses Monats fehlt ohne Zahlung
    offeneMieten: ["w12"],
    // verspätete Zahlungen: Monate vor dem Mietmonat
    verspaetet: { w12: [2, 5] },

    // Simulierte Kontoumsätze. "fuer" ist nur die Auflösung der Demo, die App schlägt selbst vor.
    umsaetze: [
      { id: "u1", tag: 0, art: "miete", fuer: "w3", betrag: 795, auftraggeber: "Yilmaz, Emre", zweck: "Miete {monat} Lindenallee 4" },
      { id: "u2", tag: 0, art: "miete", fuer: "w10", betrag: 735, auftraggeber: "Köhler, Dirk", zweck: "Miete {monat}" },
      { id: "u3", tag: 0, art: "miete", fuer: "w17", betrag: 840, auftraggeber: "Ludwig, Petra", zweck: "Miete" },
      { id: "u4", tag: 0, art: "miete", fuer: "w22", betrag: 655, auftraggeber: "M. Brenner", zweck: "Miete {monat} 1. OG" },
      { id: "u5", tag: 0, art: "miete", fuer: "w28", betrag: 760, auftraggeber: "Roth, Familie", zweck: "Miete Am Deich 3" },
      { id: "u6", tag: 2, art: "miete", fuer: "w19", betrag: 713, auftraggeber: "J. Kruse", zweck: "{monat} 2. OG" },
      { id: "u7", tag: 4, art: "nk", fuer: "w25", betrag: 86, auftraggeber: "Peters, Hanna", zweck: "Nachzahlung Nebenkosten" },
      { id: "u8", tag: 8, art: "nk", fuer: "w32", betrag: 42, auftraggeber: "Lorenz, Mia", zweck: "NK-Nachzahlung" }
    ],

    nachrichten: [
      { id: "n1", tag: 0, wohnung: "w4", von: "Sabine Neumann", kategorie: "Reparatur", dringend: true,
        betreff: "Heizung im Bad bleibt kalt",
        text: "Guten Morgen, seit gestern Abend wird der Heizkörper im Bad nicht mehr warm. Entlüften habe ich schon versucht. Können Sie jemanden schicken? Ich bin ab 15 Uhr zu Hause.",
        kurz: "Heizkörper im Bad seit gestern kalt, Entlüften half nicht. Ab 15 Uhr erreichbar.",
        entwurf: "Liebe Frau Neumann,\n\ndanke für Ihre Nachricht. Ich beauftrage heute einen Heizungsbauer und melde mich mit einem Termin, gern ab 15 Uhr.\n\nViele Grüße\n{name}" },
      { id: "n2", tag: 0, wohnung: "w14", von: "Andreas Pohl", kategorie: "Nebenkosten", dringend: false,
        betreff: "Frage zur Abrechnung",
        text: "Hallo, in der letzten Nebenkostenabrechnung ist die Position Hausmeister deutlich höher als im Vorjahr. Woran liegt das?",
        kurz: "Fragt, warum die Hausmeisterkosten gestiegen sind.",
        entwurf: "Hallo Herr Pohl,\n\ndie Hausmeisterkosten sind gestiegen, weil der Dienstleister erstmals auch den Winterdienst übernommen hat. Die Rechnungen können Sie gern einsehen.\n\nViele Grüße\n{name}" },
      { id: "n3", tag: 1, wohnung: "w21", von: "Rolf Jansen", kategorie: "Anfrage", dringend: false,
        betreff: "Fahrradständer im Hof",
        text: "Moin, wäre es in Ordnung, wenn ich auf eigene Kosten einen kleinen Fahrradständer im Hof aufstelle?",
        kurz: "Möchte auf eigene Kosten einen Fahrradständer im Hof aufstellen.",
        entwurf: "Moin Herr Jansen,\n\ngute Idee. Bitte stellen Sie den Ständer so auf, dass der Weg zu den Mülltonnen frei bleibt. Dann gern.\n\nViele Grüße\n{name}" },
      { id: "n4", tag: 3, wohnung: "w12", von: "Jonas Sommer", kategorie: "Zahlung", dringend: true,
        betreff: "Miete diesen Monat",
        text: "Hallo, mein Gehalt kommt diesen Monat später. Ich überweise die Miete spätestens am 20. Tut mir leid für die Verzögerung.",
        kurz: "Miete kommt verspätet, Zahlung spätestens am 20. zugesagt.",
        entwurf: "Hallo Herr Sommer,\n\ndanke, dass Sie Bescheid geben. Der 20. ist in Ordnung. Bitte denken Sie an die vollständige Miete von 805 €.\n\nViele Grüße\n{name}" },
      { id: "n5", tag: 5, wohnung: "w30", von: "Nina Seidel", kategorie: "Reparatur", dringend: false,
        betreff: "Wasserhahn in der Küche tropft",
        text: "Hallo, der Wasserhahn in der Küche tropft seit ein paar Tagen, auch wenn er ganz zugedreht ist.",
        kurz: "Küchenarmatur tropft dauerhaft.",
        entwurf: "Hallo Frau Seidel,\n\ndanke für den Hinweis. Ich schicke Ihnen diese Woche einen Installateur. Er meldet sich vorher telefonisch bei Ihnen.\n\nViele Grüße\n{name}" },
      { id: "n6", tag: 6, wohnung: "w18", von: "Familie Kaya", kategorie: "Bescheinigung", dringend: false,
        betreff: "Mietbescheinigung für das Wohngeld",
        text: "Guten Tag, für unseren Wohngeldantrag brauchen wir eine Mietbescheinigung. Können Sie uns das Formular ausfüllen?",
        kurz: "Bittet um eine ausgefüllte Mietbescheinigung für den Wohngeldantrag.",
        entwurf: "Guten Tag Familie Kaya,\n\nsehr gern. Schicken Sie mir das Formular einfach per E-Mail, ich fülle es bis Ende der Woche aus.\n\nViele Grüße\n{name}" },
      { id: "n7", tag: 9, wohnung: "w27", von: "Laura Hartmann", kategorie: "Besichtigung", dringend: false,
        betreff: "Anfrage zur Wohnung Am Deich 3",
        text: "Hallo, ich interessiere mich für die freie Wohnung Am Deich 3. Wäre eine Besichtigung am Wochenende möglich?",
        kurz: "Interessentin für die freie Wohnung, möchte am Wochenende besichtigen.",
        entwurf: "Hallo Frau Hartmann,\n\nvielen Dank für Ihr Interesse. Eine Besichtigung ist am Samstag um 11 Uhr möglich. Passt Ihnen das?\n\nViele Grüße\n{name}" },
      { id: "n8", tag: 12, wohnung: "w8", von: "Familie Wagner", kategorie: "Reparatur", dringend: false,
        betreff: "Rauchmelder piept",
        text: "Hallo, der Rauchmelder im Flur piept alle paar Minuten. Ist das die Batterie?",
        kurz: "Rauchmelder im Flur piept regelmäßig, vermutlich Batterie.",
        entwurf: "Hallo Familie Wagner,\n\ndas ist sehr wahrscheinlich die Batterie. Ich schicke Ihnen in den nächsten Tagen den Wartungsdienst, der das Gerät tauscht.\n\nViele Grüße\n{name}" }
    ],

    belegarten: ["Grundsteuer", "Wasser und Abwasser", "Müllabfuhr", "Gebäudeversicherung", "Allgemeinstrom", "Heizkosten", "Schornsteinfeger", "Hausmeister und Garten"],
    belegeFehlen: [
      { id: "b1", tag: 0, haus: "h2", art: "Heizkosten" },
      { id: "b2", tag: 0, haus: "h3", art: "Allgemeinstrom" },
      { id: "b3", tag: 1, haus: "h5", art: "Wasser und Abwasser" },
      { id: "b4", tag: 2, haus: "h6", art: "Heizkosten" },
      { id: "b5", tag: 3, haus: "h2", art: "Schornsteinfeger" },
      { id: "b6", tag: 4, haus: "h7", art: "Grundsteuer" },
      { id: "b7", tag: 5, haus: "h3", art: "Müllabfuhr" },
      { id: "b8", tag: 6, haus: "h5", art: "Hausmeister und Garten" },
      { id: "b9", tag: 8, haus: "h7", art: "Allgemeinstrom" },
      { id: "b10", tag: 10, haus: "h5", art: "Gebäudeversicherung" }
    ],

    dokumenteFehlen: [
      { id: "d1", tag: 1, wohnung: "w7", art: "Mietvertrag" },
      { id: "d2", tag: 2, wohnung: "w12", art: "Übergabeprotokoll" },
      { id: "d3", tag: 3, wohnung: "w16", art: "Kautionsnachweis" },
      { id: "d4", tag: 4, wohnung: "w20", art: "Mietvertrag" },
      { id: "d5", tag: 5, wohnung: "w23", art: "Übergabeprotokoll" },
      { id: "d6", tag: 6, wohnung: "w25", art: "Mietvertrag" },
      { id: "d7", tag: 7, wohnung: "w30", art: "Kautionsnachweis" },
      { id: "d8", tag: 8, wohnung: "w32", art: "Mietvertrag" },
      { id: "d9", tag: 9, wohnung: "w11", art: "Übergabeprotokoll" },
      { id: "d10", tag: 9, haus: "h3", art: "Energieausweis" },
      { id: "d11", tag: 11, haus: "h6", art: "Energieausweis" }
    ],

    // Tag, ab dem ein Mietfall als Tagesaufgabe erscheint
    pruefTage: { w2: 1, w8: 2, w11: 3, w15: 4, w19: 5, w24: 7, w29: 9, w31: 11 },

    fristen: [
      { titel: "Gebäudeversicherung", detail: "Jahresbeitrag für alle Häuser", jaehrlich: "01-01" },
      { titel: "Rauchmelder-Wartung", detail: "Rosenstraße 15 und Am Deich 3", jaehrlich: "03-15" },
      { titel: "Rauchmelder-Wartung", detail: "Übrige Häuser", jaehrlich: "09-15" }
    ],

    // fiktive Familie; wer was übernimmt, ist nur ein Startvorschlag und in Aufgaben änderbar
    personen: ["Hans", "Melanie", "Peter", "Christine"],
    zuteilung: { umsatz: "Melanie", nachricht: "Hans", beleg: "Melanie", dokument: "Christine", miete: "Hans", e1: "Hans", e2: "Melanie", e3: "Peter", e4: "Christine" },

    eigeneAufgaben: [
      { id: "e1", tag: 0, min: 5, text: "Heizungsbauer für Lindenallee 4 anrufen" },
      { id: "e2", tag: 0, min: 3, text: "Mieteingang Wohnung 12 klären" },
      { id: "e3", tag: 3, min: 10, text: "Fotos der freien Wohnung Am Deich machen" },
      { id: "e4", tag: 7, min: 5, text: "Termin für die Rauchmelder-Wartung abstimmen" }
    ]
  };
})(window.HO = window.HO || {});
