# Site risk: German International School Washington

A single-page app that shows which hazards are likely to reach the school at 8617 Chateau Drive, Potomac, Maryland, how often that happened in the past, and how certain the numbers are.

This is an independent private project. The school did not commission, review or publish it. All data comes from public sources.

Run the commands below in this folder (`gisw/`).

## Open

Open `index.html` in a current browser. It contains all data. Only the 3D map, the place search and the live services search need the internet. If the browser blocks map tiles for local files, start a small server and open http://127.0.0.1:8790:

    python3 -m http.server 8790 --bind 127.0.0.1

## Rebuild

    python3 src/build.py        # writes index.html and src/data/data.json
    node src/check.js 5         # prints the probabilities for 5 years with the code of the app

| File | Content |
|---|---|
| `src/catalogue.py` | Hand-checked incidents, hazards, texts and source links |
| `src/data/baked.json` | Data prepared from the public downloads |
| `src/core.js` | Calculation, dates, units |
| `src/map.js`, `timeline.js`, `views.js`, `main.js` | Map, timeline, panels and tables, controls |
| `src/body.html`, `style.css`, `*.woff2` | Page frame, design, fonts |

## Refresh the raw data

    python3 -I src/fetch.py ~/gisw-downloads
    uv run --no-project --with shapely python -I src/bake.py ~/gisw-downloads
    python3 src/build.py

`fetch.py` names every download address. The power outage files are several gigabytes; only Montgomery County is kept. After a refresh, also change the end dates: `stand` in `build.py`, and `seit` and `bis` in `catalogue.py`.

Method, findings and limits are in `RESEARCH.md`. Map data: OpenStreetMap contributors, ODbL 1.0. Font: Barlow Semi Condensed, SIL Open Font License 1.1 (`src/OFL.txt`).

## Guided tour

Click "3-minute tour", open `index.html#tour`, or run `scripts/tour.sh`. The tour starts with the verdict, goes through events since January 2022 that the school itself documented, and ends with an outlook to the end of 2029. The tone is humorous; the facts have sources.

The browser speaks the text live (Web Speech API), so there are no audio files. You can choose the voice and one of six speeds before the start, and change the speed during the tour. Voices on the device come first. Online voices send the spoken text to their provider. Without an English voice the tour runs as text.

The script is in `src/tour.json`, one step per block. `{flood.3}` is replaced by the current estimate (hazard, years). Run `python3 src/build.py` after a change.
