# Prompts für die Themenbilder

Ein Bild pro Thema. Es liegt hinter der Startseite: oben stehen Datum, Begrüßung und Spruch, ab der Mitte schieben sich die Karten darüber.

**Für alle Bilder gleich**
- Hochformat 9:19,5, mindestens 1170 × 2532 px.
- Kein Text, keine Buchstaben, keine Logos, keine Personen, kein Wasserzeichen.
- Oberes Drittel ruhig und eher dunkel (Himmel, Wand, Dämmerung), denn dort steht die Begrüßung in heller Schrift.
- Das Motiv sitzt im mittleren Drittel. Das untere Drittel läuft dunkel aus, denn darüber liegen die Karten.
- Fotografischer Stil, warmes, natürliches Licht. Keine Glanz-, Neon- oder 3D-Effekte.

**Ablage:** Rohbilder als `bilder/themen/roh/<id>.png` speichern. Dann ausführen:
`powershell -ExecutionPolicy Bypass -File werkzeuge\bilder-verkleinern.ps1`
Das Skript schreibt `bilder/themen/<id>.jpg`. Danach in `js/ui.js` beim Thema `bild: true` setzen und die Datei in `sw.js` eintragen.

| id | Thema | Prompt |
|---|---|---|
| christmas | Christmas Glow | A cozy living room window at blue hour in December, a small decorated Christmas tree with warm fairy lights on the right, snow falling softly outside over a quiet street, candles on the windowsill. Calm dark blue evening sky filling the upper third. Warm golden light, cinematic photo, shallow depth of field. Portrait 9:19.5, no text, no people. |
| newyork | New York Nights | View from a high apartment window over Manhattan at dusk, the skyline glowing in warm amber lights in the middle of the frame, a steaming coffee mug on the windowsill in the lower part. Deep calm evening sky in the upper third. Cinematic photo, warm tones. Portrait 9:19.5, no text, no people. |
| california | California Sunset | A quiet Pacific beach in California at sunset, a few tall palm trees silhouetted in the middle, the sun just touching the ocean, soft orange and coral light. Upper third calm gradient sky, lower third dark sand. Cinematic photo. Portrait 9:19.5, no text, no people. |
| mountain | Mountain Lake | A still alpine lake at early morning, mountains reflected in the water in the middle of the frame, a small wooden jetty in the lower part, soft mist. Calm sky in the upper third. Natural light, cinematic landscape photo, muted teal and green. Portrait 9:19.5, no text, no people. |
| beach | Beach Morning | An empty North Sea beach in the early morning, dunes with beach grass and a wooden path leading to the sea in the middle, gentle waves, pale soft light. Calm sky in the upper third, darker dunes at the bottom. Cinematic photo, soft blue and sand tones. Portrait 9:19.5, no text, no people. |
| cozy | Cozy Home | A warm kitchen table by a window on a quiet morning, a cup of coffee, an open notebook and a small vase with fresh flowers in the middle of the frame, soft sunlight. Dark calm wall in the upper third, the table edge falling into shadow at the bottom. Cinematic photo, warm amber tones. Portrait 9:19.5, no text, no people. |
