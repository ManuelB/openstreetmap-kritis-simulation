# Standortrisiko

HTML-Seiten mit 3D-Stadtmodell aus OpenStreetMap, historischen Ereignissen auf einer Zeitleiste und geschätzten Eintrittswahrscheinlichkeiten. Grundlage ist die Risikoanalyse nach BSI-Standard 200-4.

| Adresse | Inhalt |
|---|---|
| `/gisw/` | German International School Washington D.C. (Englisch), nur öffentliche Daten. Details in [gisw/README.md](gisw/README.md) und [gisw/RESEARCH.md](gisw/RESEARCH.md) |
| `/intern/#<Schlüssel>` | Geschützte Ansicht, verschlüsselt mit AES-256-GCM |

Die Startadresse `/` leitet auf `/gisw/` weiter. Zwischen den Ansichten wechselt man nur über die Adresse, die Seiten verweisen nicht aufeinander.

## Auf GitHub Pages veröffentlichen

Im Repository unter Settings → Pages „Deploy from a branch“ wählen, dann Branch `main` und Ordner `/ (root)`. Es gibt keinen Build-Schritt. `.nojekyll` sorgt dafür, dass GitHub die Dateien unverändert ausliefert.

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

Kartendaten: © OpenStreetMap-Mitwirkende, ODbL 1.0. Karte: MapLibre GL JS und OpenFreeMap. Schrift: Barlow Semi Condensed, SIL Open Font License 1.1 ([Lizenztext](gisw/src/OFL.txt)).
