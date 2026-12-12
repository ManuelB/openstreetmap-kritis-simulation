# Standortrisiko

HTML-Seiten mit 3D-Stadtmodell aus OpenStreetMap, historischen Ereignissen auf einer Zeitleiste und geschätzten Eintrittswahrscheinlichkeiten. Grundlage ist die Risikoanalyse nach BSI-Standard 200-4.

| Adresse | Inhalt |
|---|---|
| `/` | Startseite auf Deutsch und Englisch, mit je einem Knopf zur Tour |
| `/gisw/` | German International School Washington D.C. (Englisch), nur öffentliche Daten. Details in [gisw/README.md](gisw/README.md) und [gisw/RESEARCH.md](gisw/RESEARCH.md) |
| `/gisw/de/` | Dieselbe Seite auf Deutsch, mit eigener Tour |
| `/intern/#<Schlüssel>` | Geschützte Ansicht, verschlüsselt mit AES-256-GCM |

Nur die Startseite verlinkt die beiden Sprachfassungen. Sonst wechselt man über die Adresse. Auf die geschützte Ansicht verweist keine Seite.

## Auf GitHub Pages veröffentlichen

Im Repository unter Settings → Pages „Deploy from a branch“ wählen, dann Branch `main` und Ordner `/ (root)`. Es gibt keinen Build-Schritt. `.nojekyll` sorgt dafür, dass GitHub die Dateien unverändert ausliefert.

## Google Analytics

Die Mess-ID (`G-…`) steht oben in `statistik.js`. Ist sie leer, wird nichts geladen und nichts gefragt. Sonst lädt die Seite Google erst nach der Zustimmung. Auf der Startseite gilt dafür der Klick auf „Deutsch“ oder „English“ (Hinweis im Kleingedruckten). Wer eine GISW-Seite direkt öffnet, wird gefragt. Die Cookies enden mit der Browsersitzung. Das gilt nur über https, also nicht lokal. Eingebunden ist das Skript auf der Startseite und den beiden GISW-Seiten. In `intern/` gehört es nicht, weil dort der Schlüssel in der Adresse steht.

## Kontakt

Manuel Blechschmidt, [WhatsApp +49 173 6322621](https://wa.me/491736322621)

## Lokal ansehen

    python3 -m http.server 8000 --bind 127.0.0.1

Diesen Befehl nicht ohne `--bind 127.0.0.1` starten: Der Server liefert auch den Ordner `privat/` aus.

## Geschützte Ansicht pflegen

Der Klartext liegt in `privat/`. Git ignoriert diesen Ordner.

    node scripts/tresor.mjs auf '<Link oder Schlüssel>'   # entschlüsselt nach privat/intern/
    node scripts/tresor.mjs zu                            # verschlüsselt nach intern/daten.js
    node scripts/tresor.mjs link https://<name>.github.io/<repository>

Nach `zu` nur `intern/daten.js` einchecken. Der Schlüssel bleibt gleich, verschickte Links gelten also weiter.

- Der Schlüssel steht hinter dem `#`. Diesen Teil sendet der Browser nicht an GitHub. Er bleibt aber im Browserverlauf und in der Nachricht, mit der der Link verschickt wurde.
- Wer den Link hat, kann alles lesen und weitergeben.
- Ein neuer Schlüssel schützt nur neue Fassungen. Ältere bleiben in der Git-Historie mit dem alten Schlüssel lesbar.

## Lizenzen

Kartendaten: © OpenStreetMap-Mitwirkende, ODbL 1.0. Karte: MapLibre GL JS und OpenFreeMap. Schriften: Barlow Semi Condensed ([Lizenztext](gisw/src/OFL.txt)) und Fraunces ([Lizenztext](schrift/OFL.txt)), beide SIL Open Font License 1.1.
