"""Turns the raw downloads into src/data/baked.json.

Usage:  python3 bake.py <download folder>
Needs shapely (uv run --no-project --with shapely python bake.py <folder>).
The folder layout and the download addresses are listed in README.md.
"""
import sys, json, csv, math, re, os, datetime as dt, collections
from zoneinfo import ZoneInfo
from shapely.geometry import shape, Point, Polygon, MultiPolygon, LineString
from shapely.ops import unary_union

DL = sys.argv[1].rstrip('/') + '/'
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
SITE = (39.0109, -77.1773)
NY, UTC = ZoneInfo('America/New_York'), dt.timezone.utc
EST = dt.timezone(dt.timedelta(hours=-5))
MLAT = 111320.0
K = MLAT * math.cos(math.radians(39.05))
xy = lambda lon, lat: ((lon + 77.1773) * K, (lat - 39.0109) * MLAT)
ll = lambda x, y, z=None: (x / K - 77.1773, y / MLAT + 39.0109)
R5 = lambda ring: [[round(a, 5), round(b, 5)] for a, b in ring]
dist = lambda lat, lon: math.hypot(*xy(lon, lat)) / 1000
iso = lambda t: t.strftime('%Y-%m-%dT%H:%M')
MI = 1.609344

def transform(f, g):
    return Polygon([f(*c) for c in g.exterior.coords])

# ---------- county outline ----------
county = shape(json.load(open(DL + 'gis/county.json'))['features'][0]['geometry'])
countyP = [[R5(county.exterior.coords)]]

# ---------- daily series ----------
def series(station, key, name, unit, thr, conv, minv, ticks, since='19960101', low=False):
    days = {}
    for r in csv.reader(open(DL + f'ghcn/{station}.csv')):
        if r[2] == key and r[5] == '' and r[1] >= since: days[r[1]] = round(conv(int(r[3])), 1)
    return pack(sorted(days.items()), name, unit, thr, minv, ticks)
def pack(days, name, unit, thr, minv, ticks):
    ev, prev, jm = [], None, {}
    for d, v in days:
        t = dt.date(int(d[:4]), int(d[4:6]), int(d[6:]))
        if v >= thr:
            if prev and (t - prev).days == 1:
                if v > ev[-1][1]: ev[-1] = [t.isoformat(), v]
            else: ev.append([t.isoformat(), v])
            prev = t
        if t.year not in jm or v > jm[t.year][1]: jm[t.year] = [t.year, v, t.isoformat()]
    return dict(name=name, einheit=unit, schwelle=thr, jahre=round(len(days) / 365.25, 2), ereignisse=ev, jahresmax=list(jm.values()), min=minv, ticks=ticks)
IAD = 'USW00093738'
M = {
 'heat': series(IAD, 'TMAX', 'Highest temperature', '°F', 100, lambda v: v * .18 + 32, 85, [85, 90, 95, 100, 105]),
 'gust': series(IAD, 'WSF5', 'Strongest wind gust', 'mph', 58, lambda v: v / 10 * 2.23694, 30, [30, 40, 50, 60, 70]),
 'snow': series(IAD, 'SNOW', 'Most snow in one day', 'in', 6, lambda v: v / 25.4, 0, [0, 6, 12, 18, 24]),
 'rain': series(IAD, 'PRCP', 'Most rain in one day', 'in', 3, lambda v: v / 254, 0, [0, 1, 2, 3, 4, 5, 6]),
}
aq = [(a.replace('-', ''), v) for a, v, *_ in json.load(open(DL + 'aqs/mc.json')) if a >= '2009-01-01']
M['air'] = pack(aq, 'Worst daily air quality index', 'AQI', 151, 0, [0, 50, 100, 150, 200])
# Tornado warnings whose polygon covered the school (polygon warnings since October 2007)
tw = []
for x in json.load(open(DL + 'iem/sbw.json'))['sbws']:
    if x['phenomena'] == 'TO' and x['issue'] >= '2007-10-01':
        tw.append([iso(dt.datetime.strptime(x['issue'], '%Y-%m-%dT%H:%MZ').replace(tzinfo=UTC).astimezone(NY)), None])
M['twarn'] = dict(name='Tornado warnings', einheit='', schwelle=0, jahre=round((dt.date(2026, 12, 12) - dt.date(2007, 10, 1)).days / 365.25, 2), ereignisse=tw)

# ---------- NOAA Storm Events: one entry per storm ----------
mc = json.load(open(DL + 'storm/mc.json'))
def P(s):  # Storm Events local standard time (EST all year) to clock time; two-digit years after 2026 are 19xx
    t = dt.datetime.strptime(s, '%d-%b-%y %H:%M:%S')
    if t.year > 2026: t = t.replace(year=t.year - 100)
    return t.replace(tzinfo=EST).astimezone(NY)
BAD = re.compile(r'year[- ]old|deceased|\bdied|killed|fatal|\bman\b|\bwoman\b|\bmale\b|\bfemale\b|funnel', re.I)
def clean(t): return re.sub(r'\s*\|+\s*', ' ', t or '').strip()
def storms(types, r, art, tid):
    rec = sorted([e for e in mc if e['EVENT_TYPE'] in types and e['BEGIN_LAT'] and e['BEGIN_YEARMONTH'] >= '200801'], key=lambda e: P(e['BEGIN_DATE_TIME']))
    cl = []
    for e in rec:
        a, b = P(e['BEGIN_DATE_TIME']), P(e['END_DATE_TIME'])
        if cl and a - cl[-1]['b'] <= dt.timedelta(hours=6): cl[-1]['b'] = max(b, cl[-1]['b']); cl[-1]['l'].append(e)
        else: cl.append(dict(a=a, b=b, l=[e]))
    out = []
    for c in cl:
        pts, near = {}, []
        for e in c['l']:
            la, lo = float(e['BEGIN_LAT']), float(e['BEGIN_LON'])
            if not (38.9 < la < 39.4 and -77.6 < lo < -76.85): continue
            pts[(round(lo, 4), round(la, 4))] = 1; near.append((dist(la, lo), e))
        if not pts: continue
        near.sort(key=lambda q: q[0]); hit = [(d, e) for d, e in near if d <= r]
        if c['b'] <= c['a']: c['b'] = c['a'] + dt.timedelta(minutes=30)
        show = hit or near[:1]; txt = []
        for d, e in show[:3]:
            n = clean(e['EVENT_NARRATIVE'])
            if n and not BAD.search(n): txt.append([round(d / MI, 1), re.sub(r'\s+', ' ', n[:420])])
        u = unary_union([Point(*xy(*p)).buffer(r * 1000) for p in pts])
        inter = u.intersection(transform(lambda x, y, z=None: xy(x, y), county))
        death = sum(int(e['DEATHS_DIRECT'] or 0) for e in c['l']); inj = sum(int(e['INJURIES_DIRECT'] or 0) for e in c['l'])
        o = dict(id=f"{tid}{c['a']:%Y-%m-%d}" + ('' if not any(x['id'] == f"{tid}{c['a']:%Y-%m-%d}" for x in out) else 'b'), art=art, start=iso(c['a']), end=iso(c['b']),
                 punkte=[list(p) for p in pts], r=r, geschaetzt=1, n=len(c['l']), nah=round(near[0][0] / MI, 1), hit=len(hit), txt=txt, tote=death, verletzte=inj,
                 ids=[e['EVENT_ID'] for d, e in show[:4]], anteil=round(inter.area / 1e6 / 1277.2, 6))
        out.append(o)
    return out
flood = storms(('Flash Flood', 'Flood'), 1.0, 'flood', 'F')
wind = storms(('Thunderstorm Wind',), 1.609, 'storm', 'W')

# Tornado tracks since 1996. Area of concern: the track plus one mile either side.
tor, fl = [], {}
for e in mc:
    if e['EVENT_TYPE'] != 'Tornado' or P(e['BEGIN_DATE_TIME']).year < 1996: continue
    a = P(e['BEGIN_DATE_TIME']); b = P(e['END_DATE_TIME'])
    # two 2003/2004 records carry identical or wrong end points; those outside the county are skipped
    la, lo = e['BEGIN_LAT'], e['BEGIN_LON']
    o = dict(id='T' + e['EVENT_ID'], start=iso(a), end=iso(b if b > a else a + dt.timedelta(minutes=10)), f=e['TOR_F_SCALE'], len=e['TOR_LENGTH'], wid=e['TOR_WIDTH'], inj=int(e['INJURIES_DIRECT'] or 0), von=e['BEGIN_LOCATION'].title(), bis=e['END_LOCATION'].title(), eid=e['EVENT_ID'])
    if la and 38.9 < float(la) < 39.4:
        p = [float(lo), float(la)]; q = [float(e['END_LON'] or lo), float(e['END_LAT'] or la)]
        o['linie'] = [p, q]
        g = LineString([xy(*p), (xy(*q)[0] + .5, xy(*q)[1])]).buffer(1609.344, 8)
        o['km'] = round(LineString([xy(*p), xy(*q)]).distance(Point(0, 0)) / 1000, 2)
        gl = transform(ll, g); fl['R' + e['EVENT_ID'] + '_1.609'] = [[R5(gl.exterior.coords)]]
    tor.append(o)

# ---------- EAGLE-I county outages ----------
CUST = 395748
s = {}
for y in range(2014, 2026):
    for r in csv.DictReader(open(DL + f'eagle/mc_{y}.csv')):
        v = r.get('sum') or r.get('customers_out') or ''
        try: s[dt.datetime.strptime(r['run_start_time'], '%Y-%m-%d %H:%M:%S').replace(tzinfo=UTC)] = float(v)
        except ValueError: pass
T = sorted(s); ev, cur = [], None
jahr = collections.Counter()
for i, t in enumerate(T):
    v = s[t]; step = min(1.0, (T[i + 1] - t).total_seconds() / 3600) if i + 1 < len(T) else .25
    jahr[t.astimezone(NY).year] += v * step
    if v >= 5000:
        if cur and (t - cur['b']).total_seconds() <= 3 * 3600: cur['b'] = t; cur['h'] += step; cur['v'].append((t, v))
        else:
            cur = dict(a=t, b=t, h=step, v=[(t, v)]); ev.append(cur)
power = []
for c in ev:
    pk = max(v for _, v in c['v']); h = (c['b'] - c['a']).total_seconds() / 3600 + .25
    if pk < 10000 or h < 4: continue
    # hourly maximum, from one hour before to the moment the county falls below 5,000
    hr = {}
    for t in T:
        if c['a'] - dt.timedelta(hours=1) <= t <= c['b'] + dt.timedelta(hours=2):
            k = t.replace(minute=0); hr[k] = max(hr.get(k, 0), s[t])
    ks = sorted(hr); vl = [[iso(k.astimezone(NY)), int(hr[k])] for k in ks]
    power.append(dict(start=iso(c['a'].astimezone(NY)), end=iso(c['b'].astimezone(NY)), peak=int(pk), h=round(h, 1), verlauf=vl))
saidi = [dict(j=y, b=round(jahr[y] / CUST, 2)) for y in range(2015, 2026)]

# ---------- infrastructure around the school ----------
inf = []
NAMES = {'fire_station': 'Fire station', 'hospital': 'Hospital', 'police': 'Police', 'fuel': 'Gas station', 'school': 'School', 'substation': 'Substation', 'water_works': 'Water plant', 'plant': 'Power plant'}
for x in json.load(open(DL + 'geo/infra.json'))['elements']:
    t = x['tags']; c = x.get('center') or x
    k = NAMES.get(t.get('amenity') or t.get('power') or t.get('man_made'))
    if not k or (k == 'Power plant') or not c.get('lat'): continue
    v = '/'.join(str(round(int(q) / 1000)) for q in t.get('voltage', '').split(';') if q.strip().isdigit())
    inf.append(dict(k=k, n=t.get('name', '')[:60], v=v + ' kV' if v else '', x=round(c['lon'], 5), y=round(c['lat'], 5)))

# ---------- FEMA flood zones near the school ----------
zones = []
for f in json.load(open(DL + 'gis/sfha.json'))['features']:
    z = f['attributes'].get('FLD_ZONE')
    if f['attributes'].get('SFHA_TF') != 'T': continue
    g = unary_union([Polygon(r) for r in f['geometry']['rings'] if len(r) > 3 and Polygon(r).is_valid]).simplify(.00004)
    for p in (g.geoms if isinstance(g, MultiPolygon) else [g]):
        if p.area > 1e-8: zones.append([R5(p.exterior.coords)])

out = dict(county=countyP, messreihen=M, flood=flood, storm=wind, tornado=tor, tracks=fl, power=power, saidi=saidi, infra=inf, fema=zones)
json.dump(out, open(HERE + 'data/baked.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: len(v) for k, v in out.items()})
for k, m in M.items(): print(k, m['jahre'], len(m['ereignisse']), [e for e in m['ereignisse']][-6:])
print('flood hits', [(e['start'], e['nah']) for e in flood if e['hit']], len(flood), 'prior', sum(e['anteil'] for e in flood))
print('wind hits', [(e['start'], e['nah']) for e in wind if e['hit']], len(wind), 'prior', sum(e['anteil'] for e in wind))
print('tor', [(e['id'], e['start'], e['f'], e.get('km')) for e in tor])
print('power', [(e['start'], e['end'], e['peak'], e['h'], len(e['verlauf'])) for e in power]); print(saidi)
