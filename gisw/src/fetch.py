"""Downloads the raw data that bake.py reads. Standard library only.

Usage:  python3 -I fetch.py <empty folder> [part ...]
Parts:  county flood-zones infra ghcn aqs warnings storm eagle   (default: all)
"eagle" reads several gigabytes of power outage data and keeps only Montgomery County.
"""
import sys, os, re, json, csv, io, gzip, socket, time, zipfile, datetime as dt, urllib.request, urllib.parse, urllib.error
DL, PARTS = sys.argv[1].rstrip('/') + '/', sys.argv[2:]
LAT, LON, YEAR = 39.0109, -77.1773, dt.date.today().year

# IPv4 first: some of these servers do not answer over IPv6, and urllib would wait for the time limit
lookup = socket.getaddrinfo
socket.getaddrinfo = lambda *a, **k: sorted(lookup(*a, **k), key=lambda r: r[0] != socket.AF_INET)

def get(url, data=None):
    for wait in (5, 20, 60, None):
        try: return urllib.request.urlopen(urllib.request.Request(url, data=data, headers={'User-Agent': 'site-risk-research/1.0'}), timeout=120)
        except urllib.error.HTTPError as e:
            if wait is None or e.code not in (429, 500, 502, 503, 504): raise
            print(e.code, url[:60], 'retrying'); time.sleep(wait)
def save(path, content):
    os.makedirs(os.path.dirname(DL + path), exist_ok=True)
    with open(DL + path, 'wb') as f: f.write(content if isinstance(content, bytes) else json.dumps(content).encode())
    print(path)

def county():
    save('gis/county.json', get("https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/tigerWMS_Current/MapServer/82/query?where=GEOID%3D%2724031%27&outFields=GEOID,NAME&outSR=4326&geometryPrecision=5&maxAllowableOffset=0.001&f=geojson").read())
def flood_zones():
    save('gis/sfha.json', get(f"https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer/28/query?geometry={LON},{LAT}&geometryType=esriGeometryPoint&inSR=4326&distance=1500&units=esriSRUnit_Meter&spatialRel=esriSpatialRelIntersects&where=SFHA_TF%3D'T'&outFields=FLD_ZONE,SFHA_TF&returnGeometry=true&outSR=4326&f=json").read())
def infra():
    a = lambda r: f'(around:{r},{LAT},{LON})'
    q = f'[out:json][timeout:60];(nwr[power=substation]{a(9000)};nwr[power=plant]{a(15000)};nwr[amenity~"^(fire_station|hospital|police|fuel)$"]{a(6000)};nwr[amenity=school]{a(2000)};nwr[man_made~"^(water_works|water_tower|pumping_station)$"]{a(9000)};);out tags center;'
    save('geo/infra.json', get('https://overpass-api.de/api/interpreter', urllib.parse.urlencode({'data': q}).encode()).read())
def ghcn():
    save('ghcn/USW00093738.csv', gzip.decompress(get('https://www.ncei.noaa.gov/pub/data/ghcn/daily/by_station/USW00093738.csv.gz').read()))
def aqs():
    out = []
    for y in range(2000, YEAR + 1):
        try: z = zipfile.ZipFile(io.BytesIO(get(f'https://aqs.epa.gov/aqsweb/airdata/daily_aqi_by_county_{y}.zip').read()))
        except Exception as e: print('air quality', y, e); continue
        for r in csv.DictReader(io.TextIOWrapper(z.open(z.namelist()[0]))):
            if (r['State Code'], r['County Code']) == ('24', '031'): out.append((r['Date'], int(r['AQI']), r['Category'], r['Defining Parameter']))
    save('aqs/mc.json', out)
def warnings():
    save('iem/sbw.json', get(f'https://mesonet.agron.iastate.edu/json/sbw_by_point.py?lat={LAT}&lon={LON}&sdate=1986-01-01&edate={dt.date.today()}').read())
def storm():
    base, out = 'https://www.ncei.noaa.gov/pub/data/swdi/stormevents/csvfiles/', []
    files = sorted(set(re.findall(r'StormEvents_details-ftp_v1\.0_d\d{4}_c\d+\.csv\.gz', get(base).read().decode())))
    for f in {f.split('_c')[0]: f for f in files}.values():  # several versions of a year can be online: keep the newest
        text = io.TextIOWrapper(gzip.GzipFile(fileobj=io.BytesIO(get(base + f).read())), encoding='latin-1')
        out += [r for r in csv.DictReader(text) if r['STATE'] == 'MARYLAND' and 'MONTGOMERY' in r['CZ_NAME'].upper()]
    save('storm/mc.json', out)
def eagle():
    ids = {2014: 42547717, 2015: 42547822, 2016: 42547825, 2017: 42547828, 2018: 42547879, 2019: 42547885, 2020: 42547894, 2021: 42547891, 2022: 42547897, 2023: 44574907, 2024: 53581661, 2025: 62164877}
    for y, i in ids.items():
        r = get(f'https://ndownloader.figshare.com/files/{i}'); head = r.readline()
        save(f'eagle/mc_{y}.csv', head + b''.join(l for l in r if l.lstrip(b'"').startswith(b'24031')))

ALL = {'county': county, 'flood-zones': flood_zones, 'infra': infra, 'ghcn': ghcn, 'aqs': aqs, 'warnings': warnings, 'storm': storm, 'eagle': eagle}
for p in PARTS or ALL: ALL[p]()
