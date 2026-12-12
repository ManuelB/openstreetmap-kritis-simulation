'use strict';
const D = JSON.parse(document.getElementById('daten').textContent);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KONTAKT = 'Contact: Manuel Blechschmidt, <a href="https://wa.me/491736322621" target="_blank" rel="noopener noreferrer">WhatsApp +49 173 6322621</a>';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (x, d = 0) => Number(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const JAHR = 365.25 * 864e5, STD = 36e5, MI = 1609.344;
const KM2 = D.countyKm2, MITTE = [-77.2042, 39.1364];

// ---------- state ----------
const SITES = Object.fromEntries(D.standorte.map((s) => [s.id, s]));
const S = Object.assign({ site: 'S', H: 5, T0: 10, auto: 0, sev: {}, risk: null, ev: null, t: null, shift: null, view: 'map' },
  (() => { try { return JSON.parse(localStorage.getItem('gisw-site-risk') || '{}'); } catch { return {}; } })());
const merken = () => { try { localStorage.setItem('gisw-site-risk', JSON.stringify({ H: S.H, T0: S.T0, auto: S.auto, sev: S.sev })); } catch { /* private mode */ } };
const orte = () => Object.values(SITES);

// ---------- time: all incident times are clock time in Washington, whatever the viewer's time zone ----------
const TZ = 'America/New_York';
const TEILE = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
const versatz = (t) => { const p = Object.fromEntries(TEILE.formatToParts(t).map((x) => [x.type, +x.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(t / 1000) * 1000; };
const MS = new Map();
const ms = (s) => { if (MS.has(s)) return MS.get(s); const u = Date.parse((s.length === 10 ? s + 'T00:00' : s) + 'Z'), t = u - versatz(u - versatz(u)); MS.set(s, t); return t; };
const jahrVon = (t) => +new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric' }).format(t);
const JETZT = ms(D.stand); // research cut-off, so that the figures do not drift with the viewing date
for (const e of D.ereignisse) {
  e.a = ms(e.start);
  e.b = e.end ? ms(e.end) + (e.end.length === 10 ? 864e5 : 0) : e.a + (e.start.length === 10 ? 864e5 : STD);
  e.exakt = e.start.length > 10 && !!e.end && e.end.length > 10;
  e.std = e.std ?? (e.exakt && !['flood', 'storm', 'tornado', 'quake'].includes(e.art) ? (e.b - e.a) / STD : null);
}
const ERE = Object.fromEntries(D.ereignisse.map((e) => [e.id, e]));
const datum = (s, lang) => {
  const d = new Date(ms(s)), tag = d.toLocaleDateString('en-US', { timeZone: TZ, day: 'numeric', month: lang ? 'long' : 'short', year: 'numeric' });
  return tag + (s.length > 10 ? ', ' + d.toLocaleTimeString('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }) : '');
};
const moment = (t) => new Date(t).toLocaleString('en-US', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const dauer = (h) => h == null ? 'not documented' : h < 1 ? `${nf(h * 60)} min` : h < 48 ? `${nf(h, h < 10 && h % 1 ? 1 : 0)} h` : `${nf(h / 24, h / 24 % 1 ? 1 : 0)} days`;
const meilen = (m) => { const x = m / MI; return `${nf(x, x < 10 ? 1 : 0)} mi (${nf(m / 1000, m < 1e4 ? 1 : 0)} km)`; };
const qmeilen = (k) => { const x = k / 2.58999; return `${nf(x, x < .1 ? 2 : x < 10 ? 1 : 0)} sq mi (${nf(k, k < .1 ? 2 : k < 10 ? 1 : 0)} km²)`; };

// ---------- geometry (locally flat, accurate enough at county scale) ----------
const MLAT = 111320, mlon = (lat) => MLAT * Math.cos(lat * Math.PI / 180);
const dist = (a, b) => Math.hypot((a[0] - b[0]) * mlon((a[1] + b[1]) / 2), (a[1] - b[1]) * MLAT); // [lon,lat] → m
function distSeg(p, a, b) {
  const kx = mlon(p[1]), ax = (a[0] - p[0]) * kx, ay = (a[1] - p[1]) * MLAT, bx = (b[0] - p[0]) * kx, by = (b[1] - p[1]) * MLAT;
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l)) : 0;
  return Math.hypot(ax + t * dx, ay + t * dy);
}
function imRing(p, r) { let i = false; for (let a = 0, b = r.length - 1; a < r.length; b = a++) { const [x, y] = r[a], [u, v] = r[b]; if ((y > p[1]) !== (v > p[1]) && p[0] < (u - x) * (p[1] - y) / (v - y) + x) i = !i; } return i; }
const ringFlaeche = (r) => { let s = 0; const k = mlon(r[0][1]); for (let i = 1; i < r.length; i++) s += (r[i - 1][0] * r[i][1] - r[i][0] * r[i - 1][1]) * k * MLAT; return Math.abs(s / 2) / 1e6; };
const kreis = ([x, y], m, n = 64) => Array.from({ length: n + 1 }, (_, i) => { const w = i / n * 2 * Math.PI; return [x + Math.cos(w) * m / mlon(y), y + Math.sin(w) * m / MLAT]; });
const schiebe = (c, d) => typeof c[0] === 'number' ? [c[0] + d[0], c[1] + d[1]] : c.map((x) => schiebe(x, d));

const inCounty = (p) => D.county.some((q) => imRing(p, q[0]));
const COUNTYBOX = (() => { const c = D.county.flatMap((q) => q[0]), x = c.map((p) => p[0]), y = c.map((p) => p[1]); return [[Math.min(...x), Math.min(...y)], [Math.max(...x), Math.max(...y)]]; })();
// Affected area of an incident: circles, a track with a buffer, or the whole county.
function flaeche(e, verschiebung) {
  const sh = verschiebung || [0, 0];
  if (e.stadtweit) return { typ: 'county', d: (p) => inCounty(p) ? 0 : Math.max(1, dist(p, MITTE)), km2: KM2, geo: { type: 'MultiPolygon', coordinates: D.county }, mitte: MITTE, box: COUNTYBOX };
  const r = (e.r || 0.15) * 1000;
  if (e.punkte) {
    const P = schiebe(e.punkte, sh), xs = P.map((c) => c[0]), ys = P.map((c) => c[1]), dx = r / mlon(39), dy = r / MLAT;
    return { typ: 'kreise', d: (p) => Math.max(0, Math.min(...P.map((c) => dist(p, c))) - r), km2: e.anteil * KM2, geo: { type: 'MultiPolygon', coordinates: P.map((c) => [kreis(c, r, 48)]) }, punkte: P, mitte: [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2],
      box: [[Math.min(...xs) - dx, Math.min(...ys) - dy], [Math.max(...xs) + dx, Math.max(...ys) + dy]] };
  }
  if (e.route) {
    const L = schiebe(D.routen[e.route], sh), puffer = D.flaechen[e.route + '_' + e.r];
    const xs = L.map((c) => c[0]), ys = L.map((c) => c[1]);
    return { typ: 'route', d: (p) => { let m = Infinity; for (let i = 1; i < L.length; i++) m = Math.min(m, distSeg(p, L[i - 1], L[i])); return Math.max(0, m - r); },
      km2: puffer.reduce((s, p) => s + p.reduce((u, q, i) => u + (i ? -1 : 1) * ringFlaeche(q), 0), 0), geo: { type: 'MultiPolygon', coordinates: schiebe(puffer, sh) }, linie: { type: 'LineString', coordinates: L }, mitte: L[Math.floor(L.length / 2)], box: [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]] };
  }
  if (e.lon == null) return null;
  const c = [e.lon + sh[0], e.lat + sh[1]];
  return { typ: 'kreis', d: (p) => Math.max(0, dist(p, c) - r), km2: Math.PI * (r / 1000) ** 2, geo: { type: 'Polygon', coordinates: [kreis(c, r)] }, mitte: c };
}
for (const e of D.ereignisse) e.fl = flaeche(e);
const pos = (s) => [s.lon, s.lat];
const treffer = (e, s) => !!e.fl && !e.referenz && !e.unklar && !e.zukunft && e.fl.d(pos(s)) <= 0;
const imGebiet = (s) => inCounty(pos(s));

// ---------- Gamma-Poisson ----------
const lnG = (z) => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, .001208650973866179, -.000005395239384953]; let x = z, y = z, t = x + 5.5; t -= (x + .5) * Math.log(t); let s = 1.000000000190015; for (const q of c) s += q / ++y; return -t + Math.log(2.5066282746310005 * s / x); };
function gammaP(a, x) {
  if (x <= 0) return 0;
  if (x < a + 1) { let s = 1 / a, d = s; for (let n = 1; n < 500; n++) { d *= x / (a + n); s += d; if (d < s * 1e-12) break; } return s * Math.exp(-x + a * Math.log(x) - lnG(a)); }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d; for (let i = 1; i < 500; i++) { const n = -i * (i - a); b += 2; d = n * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + n / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const q = d * c; h *= q; if (Math.abs(q - 1) < 1e-12) break; }
  return 1 - Math.exp(-x + a * Math.log(x) - lnG(a)) * h;
}
function gammaQ(p, a) { let lo = 0, hi = Math.max(10, a * 10); for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; gammaP(a, m) < p ? lo = m : hi = m; } return (lo + hi) / 2; }
// Posterior Gamma(alpha, beta): chance of at least one incident in H years with its 90 % range
function aus(alpha, beta, H) {
  return { lam: alpha / beta, p: 1 - (beta / (beta + H)) ** alpha, lo: 1 - Math.exp(-gammaQ(.05, alpha) / beta * H), hi: 1 - Math.exp(-gammaQ(.95, alpha) / beta * H) };
}

// Share of the county that an incident reached: documented customers, otherwise area. Large areas extend beyond the
// county line, so they are counted on a 1 km grid inside the county outline.
const RASTER = (() => { const [[x0, y0], [x1, y1]] = COUNTYBOX, o = []; for (let y = y0; y <= y1; y += 1000 / MLAT) for (let x = x0; x <= x1; x += 1000 / mlon(39.1)) if (inCounty([x, y])) o.push([x, y]); return o; })();
const anteil = (e) => e.anteil ??= e.stadtweit ? 1 : !e.fl ? 0 : e.fl.km2 < 20 ? (inCounty(e.fl.mitte) ? e.fl.km2 / KM2 : 0) : RASTER.filter((p) => e.fl.d(p) <= 0).length / RASTER.length;
const bisZeit = (r) => r.bis ? Math.min(JETZT, ms(r.bis)) : JETZT;
const katalog = (r) => D.ereignisse.filter((e) => !e.referenz && !e.zukunft && r.kat.includes(e.art) && e.a >= ms(r.seit) && e.a <= bisZeit(r));
// With backup power entered, only outages that lasted longer count (net view, BSI 200-4, chapter 9.4)
const zaehlt = (r, e, auto) => (!r.abStd || e.std == null || e.std >= r.abStd) && (!r.netto || !auto || (e.std ?? 0) > auto);
// Planned events that come back in many years: share of years with a hit (beta-binomial) instead of a random rate
function jahresmodell(k, n, q, H) {
  const a = q + k, b = 1 - q + n - k; let kein = 1; for (let i = 0; i < H; i++) kein *= (b + i) / (a + b + i);
  const N = 4000, w = []; let s = 0; for (let i = 0; i < N; i++) { const x = (i + .5) / N; w.push(s += Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x))); }
  const qu = (p) => (w.findIndex((x) => x >= p * s) + .5) / N;
  return { lam: a / (a + b), p: 1 - kein, lo: 1 - (1 - qu(.05)) ** H, hi: 1 - (1 - qu(.95)) ** H };
}

function schaetze(r, s, H = S.H) {
  const auto = S.auto || 0;
  if (r.art === 'messreihe') {
    const m = D.messreihen[r.reihe]; const n = m.ereignisse.length;
    return { ...aus(n + .5, m.jahre, H), n, T: m.jahre, prior: null, liste: [] };
  }
  if (r.art === 'rate') {
    const l = r.lam, f = r.faktor || 2;
    return { lam: l, p: 1 - Math.exp(-l * H), lo: 1 - Math.exp(-l / f * H), hi: 1 - Math.exp(-l * f * H), n: null, T: null, liste: [] };
  }
  const T = (bisZeit(r) - ms(r.seit)) / JAHR, alle = katalog(r).filter((e) => zaehlt(r, e, auto) && e.fl);
  if (r.art === 'anteilig') { // only the share of customers is known: compound Poisson, moments matched to a gamma distribution
    const q = alle.map(anteil), sum = q.reduce((a, b) => a + b, 0), sq = q.reduce((a, b) => a + b * b, 0);
    const a = sum ? Math.max(.5, sum * sum / sq) : .5, lam = Math.max(sum, .01) / T;
    return { ...aus(a, a / lam, H), n: null, alle: alle.length, T, prior: sum / T, liste: alle };
  }
  const hits = alle.filter((e) => treffer(e, s));
  const prior = alle.reduce((x, e) => x + anteil(e), 0) / T;
  if (hits.length && alle.every((e) => e.stadtweit)) return { ...aus(hits.length + .5, T, H), n: hits.length, alle: alle.length, T, prior, liste: hits };
  const n = Math.max(1, Math.round(T)), k = new Set(hits.map((e) => jahrVon(e.a))).size;
  if (r.jaehrlich && k > 1) { return { ...jahresmodell(k, Math.max(n, k), .5, H), n: hits.length, jahre: k, alle: alle.length, T: n, prior, liste: hits }; }
  // Prior: mean = county-wide rate, weight at least T0 years. The shape is at least 0.5, otherwise the range would be
  // unrealistically narrow for rare incidents without a hit.
  const m = Math.max(prior, 1e-6), a0 = Math.max(m * S.T0, .5), b0 = a0 / m;
  return { ...aus(a0 + hits.length, b0 + T, H), n: hits.length, alle: alle.length, T, prior, liste: hits };
}
// Average place in the county, for comparison. Only for hazards whose incidents have a mapped area of their own.
const ORTSBEZOGEN = new Set(['flood', 'wind', 'tornado', 'hazmat', 'aircraft']);
const schnitt = (r, e, H = S.H) => r.art === 'katalog' && ORTSBEZOGEN.has(r.id) ? 1 - Math.exp(-e.prior * H) : null;
const zahlP = (p) => p < .0095 ? nf(p * 100, 1) : p < .095 ? nf(p * 100, 1) : nf(p * 100);
const proz = (p) => p >= .995 ? '> 99%' : p < .001 ? '< 0.1%' : zahlP(p) + '%';
const bereich = (e) => e.lo >= .995 ? 'above 99%' : e.hi < .001 ? 'below 0.1%' : `${e.lo < .001 ? '0' : zahlP(e.lo)} to ${e.hi >= .995 ? 'over 99%' : proz(e.hi)}`;
const rhythmus = (l) => l >= 1 ? `about ${nf(l, l < 3 ? 1 : 0)} times a year` : l > .6 ? 'about once a year' : `about once every ${nf(1 / l, 1 / l < 3 ? 1 : 0)} years`;

// ---------- BSI 200-3, tables 8 and 9, figure 3 ----------
const HAEUF = ['rare', 'medium', 'frequent', 'very frequent'];
const SCHAD = ['negligible', 'limited', 'considerable', 'critical'];
const MATRIX = [['low', 'low', 'low', 'low'], ['low', 'low', 'medium', 'high'], ['medium', 'medium', 'high', 'very high'], ['medium', 'high', 'very high', 'very high']];
const RANG = ['low', 'medium', 'high', 'very high'];
const STUFE = { low: 'var(--gut)', medium: 'var(--warn)', high: 'var(--ernst)', 'very high': 'var(--krit)' };
const klasse = (l) => l < .2 ? 0 : l < 1 ? 1 : l <= 12 ? 2 : 3;
const schad = (r) => S.sev[r.id] ?? r.schaden;
const stufe = (r, l) => MATRIX[schad(r)][klasse(l)];

// ---------- Tooltip ----------
const tip = $('#tip');
function zeigeTip(html, x, y) { tip.innerHTML = html; tip.hidden = false; const b = tip.getBoundingClientRect(); tip.style.left = Math.max(6, Math.min(innerWidth - b.width - 6, x + 12)) + 'px'; tip.style.top = (y + b.height + 18 > innerHeight ? y - b.height - 10 : y + 14) + 'px'; }
document.addEventListener('pointermove', (e) => { const z = e.target.closest?.('[data-tip]'); z ? zeigeTip(z.dataset.tip, e.clientX, e.clientY) : tip.hidden = true; });
document.addEventListener('focusin', (e) => { const z = e.target.closest?.('[data-tip]'); if (z) { const b = z.getBoundingClientRect(); zeigeTip(z.dataset.tip, b.left, b.bottom); } else tip.hidden = true; });

// Dot with 90 % range on a scale from 0 to 100 %, hollow tick: county average
function whisker(e, avg, farbe = 'S', w = 300) {
  const h = 18, y = 9, X = (p) => 5 + p * (w - 10);
  return `<svg class="whisker" viewBox="0 0 ${w} ${h}" style="height:${h}px" preserveAspectRatio="none" aria-hidden="true">
    ${[0, .25, .5, .75, 1].map((p) => `<line x1="${X(p)}" x2="${X(p)}" y1="0" y2="${h}" stroke="var(--linie)" vector-effect="non-scaling-stroke"/>`).join('')}
    <line x1="${X(e.lo)}" x2="${X(e.hi)}" y1="${y}" y2="${y}" stroke="var(--${farbe})" stroke-width="2" opacity=".6" vector-effect="non-scaling-stroke"/>
    ${avg != null ? `<line x1="${X(avg)}" x2="${X(avg)}" y1="2" y2="${h - 2}" stroke="var(--A)" stroke-width="3" vector-effect="non-scaling-stroke"/>` : ''}
    <line x1="${X(e.p)}" x2="${X(e.p) + .01}" y1="${y}" y2="${y}" stroke="var(--fl)" stroke-width="13" stroke-linecap="round" vector-effect="non-scaling-stroke"/><line x1="${X(e.p)}" x2="${X(e.p) + .01}" y1="${y}" y2="${y}" stroke="var(--${farbe})" stroke-width="10" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}
