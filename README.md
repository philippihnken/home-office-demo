# Hausverwaltung (Demo)

Eine iPhone-Web-App für die tägliche Wohnungsverwaltung in etwa 20 Minuten: Tagesaufgaben, 32 Wohnungsakten, Zahlungsabgleich, Nebenkosten, Mietanpassungen, Nachrichten mit Antwortentwürfen, Dokumente und Einstellungen.

**Alle Daten sind erfunden.** Es gibt keine Bankverbindung, es wird nichts verschickt, es läuft keine echte KI. Alles, was man in der App tut, bleibt auf dem Gerät (localStorage, eigene Fotos in IndexedDB).

## Starten

```powershell
python -m http.server 8765
```

Dann `http://localhost:8765/?name=Anna` öffnen. Die Prüfseite `pruefung.html` läuft auch per Doppelklick.

| Parameter | Wirkung |
|---|---|
| `?name=Anna` | setzt den Namen für die Begrüßung, wird nur lokal gespeichert und aus der Adresse entfernt |
| `?datum=2026-12-12` | simuliert ein anderes Datum, zum Testen der Tageslogik |

## Aufbau

Reines HTML/CSS/JavaScript ohne Bibliotheken und Build-Schritt, klassische Skripte im Namensraum `HO`.

- `daten/startdaten.js`: fiktive Häuser, Wohnungen und ein 14-Tage-Vorrat an Vorgängen (Feld `tag`)
- `daten/sprueche.js`: 31 Sprüche, einer pro Tag
- `js/regeln.js`: reine Rechenregeln (Abgleich, Mietanpassung, Fristen, Tagesaufgaben), bekommen immer `heute`
- `js/speicher.js`: Zustand (nur Änderungen) und Fotos
- `js/ui.js`: Formate, Icons, Ring, Themen
- `js/ansichten/*.js`: je Bereich `{ titel, zeichne(c), aktionen }`
- `js/app.js`: Start, Router (`#/bereich/id`), Ereignisse, Service Worker
- `sw.js`: Offline-Cache. Neue Dateien dort in `DATEIEN` eintragen.

## Bilder

- App-Icons: `powershell -ExecutionPolicy Bypass -File werkzeuge\icons-erzeugen.ps1` (Vorlage `bilder/icon.svg`)
- Themenbilder: Prompts und Ablauf in `bilder/themen/PROMPTS.md`, Verkleinern mit `werkzeuge\bilder-verkleinern.ps1`. Rohbilder in `bilder/themen/roh/` werden nicht hochgeladen.

## Auf dem iPhone installieren

1. Link in Safari öffnen.
2. Teilen tippen (unter iOS 26 eventuell im Menü •••).
3. „Zum Home-Bildschirm“, unter iOS 26 „Als Web-App öffnen“ eingeschaltet lassen, „Hinzufügen“.
4. Die App einmal mit Internet öffnen, danach läuft sie offline. Den Namen in der App einmal eingeben, falls er fehlt (eigener Speicher).

## Hinweise

- Mietanpassung und Fristen sind vereinfacht (§§ 556, 557a, 557b, 558, 558b BGB, Kappungsgrenze 20 %). Keine Rechtsberatung.
- Updates erscheinen beim übernächsten Öffnen (Cache zuerst, im Hintergrund auffrischen).
