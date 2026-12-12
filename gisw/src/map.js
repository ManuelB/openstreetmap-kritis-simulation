// ---------- map: 3D city model from OpenStreetMap vector tiles ----------
let map, kartenBereit = false, infraPopup;
const melde = (t) => { $('#meldung').textContent = t || ''; };
const LEER = { type: 'FeatureCollection', features: [] };
const TEXT = { 'text-color': '#b9c4cb', 'text-halo-color': '#131b24', 'text-halo-width': 1.4 };
const HOEHE = ['coalesce', ['get', 'render_height'], 5];
const LICHT = ['interpolate', ['linear'], HOEHE, 0, '#8b8372', 12, '#b3a584', 30, '#dcc796', 80, '#f5e4b8'];
function stil() {
  const name = ['coalesce', ['get', 'name:en'], ['get', 'name']];
  return { version: 8, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    light: { anchor: 'viewport', color: '#fff3da', intensity: .35, position: [1.2, 210, 35] },
    sources: { osm: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
      gebaeude: { type: 'geojson', data: LEER, attribution: '' }, zone: { type: 'geojson', data: LEER }, linie: { type: 'geojson', data: LEER }, ort: { type: 'geojson', data: LEER }, infra: { type: 'geojson', data: LEER }, fema: { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: D.fema } } }, county: { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: D.county } } } },
    layers: [
      { id: 'grund', type: 'background', paint: { 'background-color': '#17212c' } },
      { id: 'gruen', type: 'fill', source: 'osm', 'source-layer': 'landcover', filter: ['in', ['get', 'class'], ['literal', ['grass', 'wood']]], paint: { 'fill-color': '#1a2b2b' } },
      { id: 'park', type: 'fill', source: 'osm', 'source-layer': 'park', paint: { 'fill-color': '#1a2b2b', 'fill-opacity': .7 } },
      { id: 'wasser', type: 'fill', source: 'osm', 'source-layer': 'water', paint: { 'fill-color': '#0e2c42' } },
      { id: 'bach', type: 'line', source: 'osm', 'source-layer': 'waterway', paint: { 'line-color': '#0e2c42', 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 1, 16, 5] } },
      { id: 'wege', type: 'line', source: 'osm', 'source-layer': 'transportation', minzoom: 13, filter: ['in', ['get', 'class'], ['literal', ['minor', 'service', 'track']]], paint: { 'line-color': '#263341', 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 13, .6, 17, 7] } },
      { id: 'bahn', type: 'line', source: 'osm', 'source-layer': 'transportation', minzoom: 11, filter: ['in', ['get', 'class'], ['literal', ['rail', 'transit']]], paint: { 'line-color': '#4a5560', 'line-width': 1, 'line-dasharray': [4, 2] } },
      { id: 'strassen', type: 'line', source: 'osm', 'source-layer': 'transportation', filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary', 'secondary', 'tertiary']]], paint: { 'line-color': ['match', ['get', 'class'], 'motorway', '#4d5b68', '#34424f'], 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 8, .6, 13, 2, 17, 13] } },
      { id: 'county', type: 'line', source: 'county', paint: { 'line-color': '#7d8a95', 'line-width': 1.5, 'line-dasharray': [3, 3] } },
      { id: 'fema', type: 'fill', source: 'fema', layout: { visibility: 'none' }, paint: { 'fill-color': '#4fa8e8', 'fill-opacity': .38 } },
      { id: 'fema-l', type: 'line', source: 'fema', layout: { visibility: 'none' }, paint: { 'line-color': '#8fc8f5', 'line-width': 1.2 } },
      { id: 'zone-f', type: 'fill', source: 'zone', paint: { 'fill-color': '#dc3c3d', 'fill-opacity': ['case', ['==', ['get', 'county'], 1], .07, .16] } },
      { id: 'zone-l', type: 'line', source: 'zone', filter: ['!=', ['get', 'route'], 1], paint: { 'line-color': '#dc3c3d', 'line-width': 2 } },
      { id: 'punkte', type: 'circle', source: 'linie', filter: ['==', ['geometry-type'], 'Point'], paint: { 'circle-radius': 4, 'circle-color': '#dc3c3d', 'circle-stroke-color': '#131b24', 'circle-stroke-width': 1.5 } },
      { id: 'linie', type: 'line', source: 'linie', filter: ['==', ['geometry-type'], 'LineString'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#dc3c3d', 'line-width': 4 } },
      { id: 'haus', type: 'fill-extrusion', source: 'osm', 'source-layer': 'building', minzoom: 13, filter: ['!=', ['get', 'hide_3d'], true], paint: { 'fill-extrusion-color': LICHT, 'fill-extrusion-height': HOEHE, 'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0], 'fill-extrusion-opacity': .96 } },
      { id: 'haus-e', type: 'fill-extrusion', source: 'gebaeude', minzoom: 13, paint: { 'fill-extrusion-color': ['match', ['get', 'z'], 2, '#b4504a', LICHT], 'fill-extrusion-height': HOEHE, 'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0], 'fill-extrusion-opacity': .96 } },
      { id: 'ort', type: 'fill-extrusion', source: 'ort', paint: { 'fill-extrusion-color': ['get', 'f'], 'fill-extrusion-height': ['interpolate', ['exponential', .5], ['zoom'], 10, 900, 13, 320, 16, 90], 'fill-extrusion-opacity': .8 } },
      { id: 'strname', type: 'symbol', source: 'osm', 'source-layer': 'transportation_name', minzoom: 14, layout: { 'symbol-placement': 'line', 'text-field': name, 'text-font': ['Noto Sans Regular'], 'text-size': 11 }, paint: TEXT },
      { id: 'strnr', type: 'symbol', source: 'osm', 'source-layer': 'transportation_name', minzoom: 9, maxzoom: 15, filter: ['all', ['has', 'ref'], ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary', 'secondary']]]], layout: { 'symbol-placement': 'line', 'symbol-spacing': 420, 'text-field': ['get', 'ref'], 'text-font': ['Noto Sans Regular'], 'text-size': 11, 'text-rotation-alignment': 'viewport' }, paint: TEXT },
      { id: 'infra', type: 'circle', source: 'infra', layout: { visibility: 'none' }, paint: { 'circle-radius': ['case', ['==', ['get', 'k'], 'Substation'], 6, 5], 'circle-color': ['case', ['==', ['get', 'k'], 'Substation'], '#fbb315', '#c9d3d9'], 'circle-stroke-color': '#131b24', 'circle-stroke-width': 2, 'circle-pitch-alignment': 'viewport' } },
      { id: 'infra-t', type: 'symbol', source: 'infra', minzoom: 12.5, layout: { visibility: 'none', 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Regular'], 'text-size': 11, 'text-offset': [0, 1.1], 'text-anchor': 'top', 'text-optional': true }, paint: TEXT },
      { id: 'ortsname', type: 'symbol', source: 'osm', 'source-layer': 'place', maxzoom: 15.5, filter: ['in', ['get', 'class'], ['literal', ['city', 'town', 'suburb', 'quarter', 'village']]], layout: { 'text-field': name, 'text-font': ['Noto Sans Regular'], 'text-size': ['match', ['get', 'class'], 'city', 17, 'town', 14, 12], 'text-max-width': 8 }, paint: { ...TEXT, 'text-color': '#dfe5e8' } },
    ] };
}
const marker = {};
function starteKarte() {
  if (!window.maplibregl) { melde('The map library could not be loaded. Please check the internet connection and reload the page. Risks and sources also work without the map.'); return; }
  try {
    map = new maplibregl.Map({ container: 'map', style: stil(), center: pos(SITES[S.site]), zoom: 15.3, pitch: 60, bearing: -22, maxPitch: 75, attributionControl: { compact: true } });
  } catch (e) { melde('The 3D map needs WebGL 2, which this browser does not provide.'); return; }
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
  map.addControl(new maplibregl.ScaleControl({ unit: 'imperial' }), 'bottom-right');
  melde('Loading city model …'); map.once('idle', () => { if ($('#meldung').textContent.startsWith('Loading city')) melde(''); });
  map.on('load', () => { kartenBereit = true; zeichneOrte(); zeichneEreignis(!!S.ev); });
  map.on('idle', faerbeGebaeude);
  map.on('error', (e) => { if (/Failed to fetch|AJAXError/.test(e.error?.message || '')) melde('Some map tiles could not be loaded.'); });
  for (const id of ['infra', 'infra-t']) {
    map.on('click', id, (e) => { const p = e.features[0].properties; infraPopup?.remove(); infraPopup = new maplibregl.Popup({ closeButton: false }).setLngLat(e.lngLat).setHTML(`<b>${esc(p.n || p.k)}</b><br>${esc(p.k)}${p.v ? ', ' + esc(p.v) : ''}<br>${orte().map((s) => `${esc(s.kurz)}: ${meilen(dist([p.x, p.y], pos(s)))}`).join('<br>')}`).addTo(map); });
    map.on('mouseenter', id, () => map.getCanvas().style.cursor = 'pointer'); map.on('mouseleave', id, () => map.getCanvas().style.cursor = '');
  }
}
function zeichneOrte() {
  if (!kartenBereit) return;
  map.getSource('ort').setData({ type: 'FeatureCollection', features: orte().map((s) => ({ type: 'Feature', properties: { f: s.farbe }, geometry: { type: 'Polygon', coordinates: [kreis(pos(s), 9, 20)] } })) });
  for (const s of orte()) {
    marker[s.id]?.remove();
    const b = document.createElement('button'); b.className = 'marke ' + s.id; b.textContent = s.kurz; b.onclick = () => waehleOrt(s.id, true);
    marker[s.id] = new maplibregl.Marker({ element: b, anchor: 'bottom', offset: [0, -46] }).setLngLat(pos(s)).addTo(map);
  }
}
const flug = (o) => { if (map) map[matchMedia('(prefers-reduced-motion: reduce)').matches ? 'jumpTo' : 'flyTo']({ duration: 2200, ...o }); };
function zumOrt(s) { flug({ center: pos(s), zoom: 15.6, pitch: 62, bearing: -22 }); }

// OpenMapTiles merges buildings of equal height into one feature. To color single buildings,
// the merged geometries are split again here.
function einzelgebaeude(test) {
  const seen = new Set(), out = [];
  for (const f of map.querySourceFeatures('osm', { sourceLayer: 'building', filter: ['!=', ['get', 'hide_3d'], true] })) {
    const ps = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [];
    for (const p of ps) {
      const r = p[0]; let x = 0, y = 0; for (let i = 1; i < r.length; i++) { x += r[i][0]; y += r[i][1]; } x /= r.length - 1; y /= r.length - 1;
      const key = x.toFixed(6) + y.toFixed(6) + f.properties.render_height; if (seen.has(key)) continue; seen.add(key);
      const g = { type: 'Feature', properties: { render_height: f.properties.render_height, render_min_height: f.properties.render_min_height, z: 0 }, geometry: { type: 'Polygon', coordinates: p } };
      const z = test([x, y]); if (z === false) continue; g.properties.z = z; out.push(g);
    }
  }
  return out;
}
let aktFl = null, faerbKey = '', faerbDaten = null;
function faerbeGebaeude() {
  if (!kartenBereit) return;
  const an = !!aktFl && !!S.ev && aktFl.typ !== 'county' && map.getZoom() >= 13;
  if (!an) { if (faerbKey) { faerbKey = ''; map.setLayoutProperty('haus', 'visibility', 'visible'); map.getSource('gebaeude').setData(LEER); faerbDaten = null; } return; }
  const c = map.getCenter(), key = [S.ev, S.shift, c.lng.toFixed(4), c.lat.toFixed(4), map.getZoom().toFixed(1), map.getBearing().toFixed(0), map.getPitch().toFixed(0)].join();
  if (key === faerbKey) return;
  const list = einzelgebaeude((p) => aktFl.d(p) <= 0 ? 2 : 0);
  if (!list.length) return;
  faerbKey = key; map.getSource('gebaeude').setData({ type: 'FeatureCollection', features: list });
  map.setLayoutProperty('haus', 'visibility', 'none');
}
// Point for the close-up and for moving an incident to another place
function innen(f) {
  if (f.typ !== 'kreise') return f.mitte;
  const p = pos(SITES[S.site]); return f.punkte.reduce((a, b) => dist(p, a) <= dist(p, b) ? a : b);
}
function zeichneEreignis(fliegen = true) {
  const e = ERE[S.ev];
  aktFl = null;
  if (e && e.fl) {
    let sh = null;
    if (S.shift && e.fl.typ !== 'county') { const z = pos(SITES[S.shift]), m = innen(e.fl); sh = [z[0] - m[0], z[1] - m[1]]; }
    aktFl = sh ? flaeche(e, sh) : e.fl;
  }
  if (!kartenBereit) return;
  faerbKey = faerbKey ? 'neu' : '';
  const feats = [];
  if (aktFl?.geo) feats.push({ type: 'Feature', properties: { route: aktFl.typ === 'route' ? 1 : 0, county: aktFl.typ === 'county' ? 1 : 0 }, geometry: aktFl.geo });
  map.getSource('zone').setData({ type: 'FeatureCollection', features: feats });
  map.getSource('linie').setData(aktFl?.linie ? { type: 'Feature', properties: {}, geometry: aktFl.linie } : aktFl?.punkte ? { type: 'Feature', properties: {}, geometry: { type: 'MultiPoint', coordinates: aktFl.punkte } } : LEER);
  if (fliegen && aktFl) {
    const nah = aktFl.box && aktFl.typ !== 'county' && fliegen !== 'ganz' && (S.shift ? pos(SITES[S.shift]) : treffer(e, SITES[S.site]) || fliegen === 'nah' ? innen(aktFl) : null);
    if (nah) flug({ center: nah, zoom: 14.2, pitch: 60, bearing: -20 });
    else if (aktFl.typ === 'county') { const c = map.cameraForBounds(aktFl.box, { padding: 30 }); flug({ center: c.center, zoom: c.zoom, pitch: 25, bearing: 0 }); }
    else if (aktFl.box) { const c = map.cameraForBounds(aktFl.box, { padding: 50 }); flug({ center: c.center, zoom: Math.min(15.5, c.zoom + .5), pitch: 52, bearing: -15 }); }
    else flug({ center: aktFl.mitte, zoom: Math.max(10, Math.min(15.6, 15.9 - Math.log2(Math.max(.25, e.r || .15) / .25) * .95)), pitch: 60, bearing: -22 });
  }
  map.triggerRepaint();
}
function zeigeInfra(an) {
  if (!kartenBereit) return;
  $('#b-infra').setAttribute('aria-pressed', an);
  for (const id of ['infra', 'infra-t']) map.setLayoutProperty(id, 'visibility', an ? 'visible' : 'none');
  if (!an) return melde('');
  const c = map.getCenter();
  if (dist([c.lng, c.lat], pos(SITES.S)) < 12000) { setzeInfra(D.infra); melde('Fire stations, hospitals, police, schools, gas stations, substations and water plants within about 6 miles of the school. Source: OpenStreetMap. Selection may be incomplete.'); }
  else ladeInfra(c);
}
function zeigeFema(an) {
  if (!kartenBereit) return;
  $('#b-fema').setAttribute('aria-pressed', an);
  for (const id of ['fema', 'fema-l']) map.setLayoutProperty(id, 'visibility', an ? 'visible' : 'none');
  if (!an) return melde('');
  melde('Blue: FEMA special flood hazard areas (1% chance a year) within about 1 mile of the school. The school itself is in Zone X, minimal flood hazard. Roads can flood outside these zones.');
  flug({ center: pos(SITES.S), zoom: 14.3, pitch: 40, bearing: 0 });
}
const setzeInfra = (l) => map.getSource('infra').setData({ type: 'FeatureCollection', features: l.map((i) => ({ type: 'Feature', properties: { k: i.k, n: i.n, v: i.v, x: i.x, y: i.y }, geometry: { type: 'Point', coordinates: [i.x, i.y] } })) });
const ART = (t) => t.power === 'substation' ? 'Substation' : t.power === 'plant' ? 'Power plant' : t.amenity === 'fire_station' ? 'Fire station' : t.amenity === 'hospital' ? 'Hospital' : t.amenity === 'police' ? 'Police' : t.amenity === 'fuel' ? 'Gas station' : t.amenity === 'school' ? 'School' : 'Service';
async function ladeInfra(c) { // any place worldwide: live from OpenStreetMap
  melde('Loading services from OpenStreetMap …');
  const a = `(around:3000,${c.lat.toFixed(5)},${c.lng.toFixed(5)})`;
  const q = `[out:json][timeout:40];(nwr[power=substation][voltage~"[0-9]{6}"]${a};nwr[power=plant]${a};nwr[amenity~"^(fire_station|hospital|police|fuel|school)$"]${a};);out tags center 400;`;
  for (const u of ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter']) {
    try {
      const r = await fetch(u, { method: 'POST', body: new URLSearchParams({ data: q }) }); if (!r.ok) continue;
      const l = (await r.json()).elements.map((x) => { const p = x.center || x; return { k: ART(x.tags), n: x.tags.name || '', v: x.tags.voltage ? x.tags.voltage.split(';').map((v) => v / 1000).join('/') + ' kV' : '', x: p.lon, y: p.lat }; });
      setzeInfra(l); return melde(`${l.length} places within 1.9 miles. Source: OpenStreetMap, just loaded.`);
    } catch { /* next server */ }
  }
  melde('The OpenStreetMap query service is busy. Please try again in a minute.');
}
function exportiere() {
  if (!kartenBereit || map.getZoom() < 13) return melde('Please zoom in until buildings are visible, then export.');
  const c = map.getCenter(), m = [c.lng, c.lat], g = einzelgebaeude((p) => dist(p, m) <= 1000 ? 0 : false);
  if (!g.length) return melde('No buildings are loaded within 0.6 miles of the center of the view.');
  const o = [`# City model ${c.lat.toFixed(5)}, ${c.lng.toFixed(5)}, radius 1 km, units meters, Z up`, '# Data: OpenStreetMap contributors, ODbL 1.0']; let n = 1;
  g.forEach((f, i) => {
    const r = f.geometry.coordinates[0].slice(0, -1).map((q) => [(q[0] - m[0]) * mlon(m[1]), (q[1] - m[1]) * MLAT]), h = f.properties.render_height || 5, b = f.properties.render_min_height || 0, k = r.length;
    if (k < 3) return; o.push('o building_' + i); for (const z of [b, h]) for (const q of r) o.push(`v ${q[0].toFixed(2)} ${q[1].toFixed(2)} ${z}`);
    for (let j = 0; j < k; j++) { const l = (j + 1) % k; o.push(`f ${n + j} ${n + l} ${n + l + k} ${n + j + k}`); }
    o.push('f ' + r.map((_, j) => n + k + j).join(' ')); n += 2 * k;
  });
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([o.join('\n')], { type: 'text/plain' })); a.download = `city_model_${c.lat.toFixed(4)}_${c.lng.toFixed(4)}.obj`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  melde(`Exported ${nf(g.length)} buildings as an OBJ file (0.6 miles around the center of the view).`);
}
