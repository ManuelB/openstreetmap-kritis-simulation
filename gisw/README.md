# Site risk: German International School Washington

A single-page app that shows which hazards are likely to reach the school at 8617 Chateau Drive, Potomac, Maryland, how often that happened in the past, and how certain the numbers are.

There are two languages: `index.html` (English) and `de/index.html` (German, metric units). They do not link to each other.

This is an independent private project. The school did not commission, review or publish it. All data comes from public sources.

Run the commands below in this folder (`gisw/`).

## Open

Open `index.html` in a current browser. It contains all data. Only the 3D map, the place search and the live services search need the internet. If the browser blocks map tiles for local files, start a small server and open http://127.0.0.1:8790:

    python3 -m http.server 8790 --bind 127.0.0.1

## Rebuild

    python3 src/build.py        # writes index.html, de/index.html and src/data/data.json
    node src/check.js 5         # prints the probabilities for 5 years with the code of the app

| File | Content |
|---|---|
| `src/catalogue.py` | Hand-checked incidents, hazards, texts and source links |
| `src/data/baked.json` | Data prepared from the public downloads |
| `src/core.js` | Calculation, dates, units |
| `src/map.js`, `timeline.js`, `views.js`, `main.js` | Map, timeline, panels and tables, controls |
| `src/body.html`, `style.css`, `*.woff2` | Page frame, design, fonts |
| `src/de_daten.py`, `src/de_code.py` | German texts for the data and for the page |
| `src/tour.json`, `src/tour_de.json` | Scripts of the two tours |

The German page is made from the same files. If an English text changes, add the German text too: the build stops when a translation is missing or no longer fits. Notes by the weather service stay in English on both pages.

## Refresh the raw data

    python3 -I src/fetch.py ~/gisw-downloads
    uv run --no-project --with shapely python -I src/bake.py ~/gisw-downloads
    python3 src/build.py

`fetch.py` names every download address. The power outage files are several gigabytes; only Montgomery County is kept. After a refresh, also change the end dates: `stand` in `build.py`, and `seit` and `bis` in `catalogue.py`.

Method, findings and limits are in `RESEARCH.md`. Map data: OpenStreetMap contributors, ODbL 1.0. Font: Barlow Semi Condensed, SIL Open Font License 1.1 (`src/OFL.txt`).

## Guided tour

Click "3-minute tour", open `index.html#tour`, or run `scripts/tour.sh` (`scripts/tour.sh xdg-open de` for German). The tour starts with the verdict, goes through events since January 2022 that the school itself documented, and ends with an outlook to the end of 2029. The tone is humorous; the facts have sources. The German narrator is an invented, self-appointed risk officer in the style of an office comedy. One short quote from the TV series "Stromberg" is marked as such.

The browser speaks the text live (Web Speech API), so there are no audio files. You can choose the voice and one of three speeds (1×, 1.5×, 2×) before the start, and change the speed during the tour. Voices on the device come first. Online voices send the spoken text to their provider. Without a voice for the language, or if the device stays silent, the tour runs as text.

The script is in `src/tour.json` (German: `src/tour_de.json`), one step per block. Both need the same steps and sources. `{flood.3}` is replaced by the current estimate (hazard, years). A `|` marks the beat before a punchline: the voice stops, then the punchline appears and is spoken a little slower. Run `python3 src/build.py` after a change.

## Contact

Manuel Blechschmidt, [WhatsApp +49 173 6322621](https://wa.me/491736322621)
