"""Builds ../index.html (English) and ../de/index.html (German) from the files in this folder. Standard library only:  python3 src/build.py"""
import json, base64, os, datetime as dt, sys
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True
import catalogue as C, de_daten, de_code
b = json.load(open(HERE + 'data/baked.json'))
STAND = '2026-12-12'  # research cut-off; rates are calculated up to this day
E = list(C.E)
SE = lambda ids: [[f'NOAA Storm Events Database, event {", ".join(ids)} (yearly CSV file)', C.NCEI]]

for e in b['flood']:
    h = e['hit']; big = e['n'] > 1
    if h:  # NOAA points can lie beside the road; Bradley Boulevard is never closer than 0.3 miles (OpenStreetMap)
        e['txt'] = [[max(m, .3) if 'Bradley' in n else m, n] for m, n in e['txt']]; e['nah'] = min(m for m, _ in e['txt'])
    t = {'2018-05-22': 'Bradley Boulevard under several feet of water', '2025-07-19': 'Water rescue on Bradley Boulevard', '2014-08-12': 'Swift water rescue on Bradley Boulevard', '2018-07-21': 'Water rescue on Bradley Boulevard', '2019-07-08': 'Bradley Boulevard partly washed out'}.get(e['start'][:10], 'Bradley Boulevard flooded') if h else 'Flooding in Montgomery County'
    if e['start'][:10] == '2021-09-01': t, e['txt'] = 'Flash flood after Hurricane Ida, Rockville', [[e['nah'], 'Water rose almost to the ceiling of ground-floor apartments near Rock Creek. One person died. (summary)']]
    x = f"{e['n']} {'reports' if big else 'report'} in the county; the nearest was {e['nah']} miles from the school."
    E.append(dict(id=e['id'], art='flood', titel=t, start=e['start'], end=e['end'], text=x.strip(), notizen=e['txt'], punkte=e['punkte'], r=e['r'], geschaetzt=1, anteil=e['anteil'], q=SE(e['ids']),
                  hinweis='Each circle (0.6 miles) marks the surroundings of one report. The size is a modeling choice, not a measured flood area. Report coordinates can be off by a few tenths of a mile.'))
for e in b['storm']:
    h = e['hit']; t = 'Storm damage near the school' if h else 'Thunderstorm wind damage in the county'
    t = {'2012-06-29': 'Derecho', '2010-07-25': 'Severe storm line, July 2010', '2025-06-19': 'Trees down along River Road'}.get(e['start'][:10], t)
    x = f"{e['n']} {'reports' if e['n'] > 1 else 'report'} in the county; the nearest was {e['nah']} miles from the school. " + (f"{e['tote']} {'person' if e['tote'] == 1 else 'people'} died. " if e['tote'] else '')
    E.append(dict(id=e['id'], art='storm', titel=t, start=e['start'], end=e['end'], text=x.strip(), notizen=e['txt'], punkte=e['punkte'], r=e['r'], geschaetzt=1, anteil=e['anteil'], q=SE(e['ids']),
                  hinweis='Each circle (1 mile) marks the surroundings of one report. The size is a modeling choice.'))
lines = {}
for e in b['tornado']:
    d = dict(id=e['id'], art='tornado', titel=f"Tornado {e['f']}, {e['von']}" + (f" to {e['bis']}" if e['bis'] != e['von'] else ''), start=e['start'], end=e['end'],
             text=f"Track {float(e['len']):g} miles long and up to {float(e['wid']):g} yards wide." + (f" {e['inj']} people were injured." if e['inj'] else ''), q=SE([e['eid']]))
    if 'linie' in e:
        lines['R' + e['eid']] = e['linie'] if e['linie'][0] != e['linie'][1] else [e['linie'][0], [e['linie'][1][0] + .00001, e['linie'][1][1]]]
        d.update(route='R' + e['eid'], r=1.609, geschaetzt=1, hinweis='The area shows the recorded track plus one mile on either side. The damage path itself was much narrower.')
    else: d['hinweis'] = 'The database gives no usable coordinates in this county. The distance to the school is unknown, and the tornado is not included in the estimate.'
    E.append(d)
CUST = 395748
stormdays = {e['start'][:10] for e in b['storm']}
for p in b['power']:
    day = p['start'][:10]; n = C.POWER_NOTE.get(day)
    t = n[0] if n else 'County power outage' + (' after thunderstorms' if day in stormdays else '')
    E.append(dict(id='P' + day, art='power', titel=t, start=p['start'], end=p['end'], std=p['h'], stadtweit=1, unklar=1, anteil=round(p['peak'] / CUST, 4), zahl=['Customers out at the peak', f"{p['peak']:,} in the county"],
                  text=(n[1] + ' ' if n else '') + f"More than 5,000 county customers were without power for about {p['h']:.2g} hours." + ('' if n or day not in stormdays else ' The weather service recorded wind damage in the county that day.'),
                  verlauf=p['verlauf'], verlaufName='Customers without power in the county', q=[['Oak Ridge National Laboratory, EAGLE-I outage data', C.EAGLE]] + (n[2] if n else [])))
assert len({e['id'] for e in E}) == len(E), [i for i in {e['id'] for e in E} if [x['id'] for x in E].count(i) > 1]
for e in E:
    assert e['q'] and all(u.startswith('https://') for _, u in e['q']), e['id']
inf = []
for i in b['infra']:
    if 'CIA' in i['n'] or 'German International' in i['n']: continue
    if any(j['k'] == i['k'] and abs(j['x'] - i['x']) < .0012 and abs(j['y'] - i['y']) < .0012 for j in inf): continue
    inf.append(i)
D = dict(stand=STAND, standorte=[dict(id='S', name='German International School Washington D.C.', kurz='School', adr='8617 Chateau Drive, Potomac, MD 20854', lat=39.0109, lon=-77.1773, farbe='#338ced')],
         zeitraum=['1996-01-01'], county=b['county'], countyKm2=1277.2, spuren=[dict(name=a, kurz=k, arten=x) for a, k, x in C.TRACKS], risiken=C.RISKS, ereignisse=sorted(E, key=lambda e: e['start'], reverse=True),
         flaechen=b['tracks'], routen=lines, messreihen=b['messreihen'], infra=inf, fema=b['fema'], saidi=b['saidi'],
         saidiText='Hours without power per county customer and year, calculated from the EAGLE-I data including all storms. The highest values come from the windstorm of March 2018 and the transmission line accident of November 2022.',
         grenzen=C.LIMITS, datenquellen=[dict(name=a, url=u, typ=t, nutzen=n) for a, u, t, n in C.SOURCES])
R = lambda f: open(HERE + f, encoding='utf-8').read()
B = lambda f: base64.b64encode(open(HERE + f, 'rb').read()).decode()
css = R('style.css').replace('__F400__', B('b400.woff2')).replace('__F600__', B('b600.woff2'))
Z = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
def block(k, v):
    if isinstance(v, list) and v and isinstance(v[0], dict): return Z(k) + ':[\n' + ',\n'.join(map(Z, v)) + '\n]'
    if isinstance(v, dict): return Z(k) + ':{\n' + ',\n'.join(Z(a) + ':' + Z(c) for a, c in v.items()) + '\n}'
    return Z(k) + ':' + Z(v)
def page(target, lang, title, D, tour, code=lambda name, text: text):
    """Writes one language. code() replaces the texts in body.html and the scripts."""
    P = lambda f: code(f, R(f))
    js = '\n'.join(P(f) for f in ('core.js', 'map.js', 'timeline.js', 'views.js', 'tour.js', 'main.js')).replace('</script', '<\\/script')
    dat = ('{\n' + ',\n'.join(block(k, v) for k, v in D.items()) + '\n}').replace('<', '\\u003c')
    assert json.loads(dat) == json.loads(json.dumps(D))
    tour = R(tour).strip().replace('<', '\\u003c')
    assert all(not s.get('ev') or s['ev'] in {e['id'] for e in D['ereignisse']} for s in json.loads(tour))
    assert all(p.strip() for s in json.loads(tour) for x in s['saetze'] for p in x.split('|')), 'empty part around | in the tour'
    h = f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' rx='3' fill='%231b2531'/%3E%3Cpath d='M3 13V7l5-4 5 4v6M6.5 13V9h3v4' stroke='%23e3cf9f' stroke-width='1.6' fill='none'/%3E%3C/svg%3E">
<link rel="stylesheet" href="https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.css" integrity="sha256-qx5w1Z7EBGW65+cDDaLzzPKBM/1QLmK9WY7vut/XpzI=" crossorigin="anonymous">
<style>
{css}</style>
</head>
<body>
{P('body.html')}
<script src="https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.js" integrity="sha256-qcniqjbU1bY7Ex8nwScvGiiIPu7MDt3R4Nv65AM7x8k=" crossorigin="anonymous"></script>
<script type="application/json" id="daten">{dat}</script>
<script type="application/json" id="tour-daten">{tour}</script>
<script>
{js}</script>
<script src="{'../' * target.count('/')}statistik.js"></script>
</body>
</html>
'''
    os.makedirs(os.path.dirname(HERE + target), exist_ok=True)
    open(HERE + target, 'w', encoding='utf-8').write(h)
    print(target[3:], len(h) // 1024, 'KB,', len(D['ereignisse']), 'incidents,', len(D['risiken']), 'hazards')
page('../index.html', 'en', 'Site risk: German International School Washington D.C.', D, 'tour.json')
a, b = (json.loads(R(f)) for f in ('tour.json', 'tour_de.json'))
assert [(s['id'], s.get('ev'), s.get('risiken'), [u for _, u in s.get('q', [])]) for s in a] == [(s['id'], s.get('ev'), s.get('risiken'), [u for _, u in s.get('q', [])]) for s in b], 'tour.json and tour_de.json differ in steps or sources'
page('../de/index.html', 'de', 'Standortrisiko: German International School Washington D.C.', de_daten.uebersetze(D), 'tour_de.json', de_code.code)
json.dump(D, open(HERE + 'data/data.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
