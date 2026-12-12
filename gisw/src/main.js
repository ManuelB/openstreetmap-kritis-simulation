// ---------- view: method and sources ----------
function zeichneQuellen() {
  const links = (q) => q.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('<br>'), LI = 'padding-left:20px;display:grid;gap:8px;margin-top:8px;max-width:78ch';
  $('#v-sources').innerHTML = `<div class="seite">
   <div><h2>Where the probabilities come from</h2><p class="einleitung">Standard 200-4 of the German Federal Office for Information Security (BSI) suggests estimating frequencies from real cases, statistics and data (chapter 9.4). This page does that for the school. The results can feed a school emergency operations plan as described in the U.S. federal guide for schools: the table on the Risks page names the functional annexes that cover each hazard.</p></div>
   <section><h3>Calculation</h3><ol style="${LI}">
    <li>Each incident gets an affected area: circles around reported places, a tornado track with one mile on either side, or the whole county. If the school lies inside, the incident counts as a hit.</li>
    <li>The areas also show how often an average place in Montgomery County, with its 493 square miles (1,277 km²), was reached. This value carries the weight of at least ${S.T0} years of observation, more for rare incidents. A place without hits therefore does not drop to zero, and one single hit does not decide the result.</li>
    <li>The hits at the school are added. Together this gives a gamma distribution for the yearly rate and from it the probability of at least one incident in the chosen time span, with a 90% range.</li>
    <li>For large power outages only the share of county customers is known. The rate is the sum of these shares divided by the years, and the range follows from how much a few large storms dominate.</li>
    <li>Golf tournaments are planned. For them the share of years with a tournament counts instead of a random rate.</li>
    <li>Short power outages, fires, pandemics, lockdowns, shelter-in-place orders, evacuations and gunfire use published statistics. Their range is a factor of 2 or 3 around the published rate.</li>
    <li>Heat, snow, air quality and tornado warnings are counted directly from daily records. Consecutive days above the threshold count as one episode.</li>
    <li>Rates are calculated up to ${datum(D.stand, true)}. NOAA storm reports run to August 2026. All times are local time in Washington.</li></ol></section>
   <section><h3>What these numbers cannot tell you</h3><ul style="${LI}">${D.grenzen.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></section>
   <section><h3>Threats and their data</h3><div class="tab"><table><thead><tr><th>BSI elementary threat</th><th>Hazard on this page</th><th>Data</th></tr></thead><tbody>${D.risiken.map((r) => `<tr><td>${esc(r.g)}</td><td>${esc(r.name)}</td><td>${links(r.q)}</td></tr>`).join('')}</tbody></table></div></section>
   <section><h3>Data sources</h3><div class="tab"><table><thead><tr><th>Source</th><th>Type</th><th>Used for</th></tr></thead><tbody>${D.datenquellen.map((q) => `<tr><td><a href="${esc(q.url)}" target="_blank" rel="noopener">${esc(q.name)}</a></td><td>${esc(q.typ)}</td><td>${esc(q.nutzen)}</td></tr>`).join('')}</tbody></table></div></section>
   <section><h3>Incident catalog</h3><p class="klein leise">${D.ereignisse.length} incidents. Click one to open it on the map.</p><div class="tab"><table><thead><tr><th>Start</th><th>Incident</th><th class="r">Duration</th><th>Relation to the school</th><th>Sources</th></tr></thead><tbody>${D.ereignisse.slice().sort((a, b) => b.a - a.a).map((e) => `<tr><td style="white-space:nowrap">${datum(e.start.slice(0, 10))}</td><td><a href="#" data-e="${esc(e.id)}">${esc(e.titel)}</a></td><td class="r" style="white-space:nowrap">${e.std == null ? '<span class="leise">–</span>' : dauer(e.std)}</td><td>${orteText(e)}</td><td>${links(e.q)}</td></tr>`).join('')}</tbody></table></div></section>
   <section><h3>Contact</h3><p>${KONTAKT.replace(/^\w+: /, '')}</p></section></div>`;
}
$('#v-sources').addEventListener('click', (e) => { const a = e.target.closest('a[data-e]'); if (a) { e.preventDefault(); ansicht('map'); waehleEreignis(a.dataset.e); } });

// ---------- controls ----------
const VIEWS = ['map', 'risks', 'sources'];
function neu() {
  if (S.view === 'map') { zeichneLinks(); zeichneGantt(); zeichneDetail(); }
  if (S.view === 'risks') { const y = $('#v-risks').scrollTop; zeichneRisiken(); $('#v-risks').scrollTop = y; }
  if (S.view === 'sources') zeichneQuellen();
}
function ansicht(v) { stopp(); S.view = v; for (const x of VIEWS) $('#v-' + x).hidden = x !== v; $$('nav button').forEach((b) => b.setAttribute('aria-selected', b.dataset.v === v)); neu(); if (v === 'map') map?.resize(); history.replaceState(null, '', v !== 'map' ? '#' + v : S.ev ? '#incident=' + encodeURIComponent(S.ev) : location.pathname + location.search); }
function waehleOrt(id, fliegen) { S.site = id; neu(); if (fliegen) zumOrt(SITES[id]); }
function waehleEreignis(id) { const e = ERE[id]; if (!e) return; stopp(); S.ev = id; S.shift = null; S.t = e.verlauf ? VA(e) : null; history.replaceState(null, '', '#incident=' + encodeURIComponent(id)); if (e.b < G.a || e.a > G.b) { const w = (G.b - G.a) / 2; fenster(e.a - w, e.a + w); } neu(); zeichneEreignis(true); if (innerWidth <= 760) $('#karte').scrollIntoView({ block: 'start' }); }
$('nav').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) ansicht(b.dataset.v); });
$('#b-infra').onclick = () => zeigeInfra($('#b-infra').getAttribute('aria-pressed') !== 'true');
$('#b-fema').onclick = () => zeigeFema($('#b-fema').getAttribute('aria-pressed') !== 'true');
$('#b-obj').onclick = exportiere;
$('#suche').addEventListener('submit', async (e) => {
  e.preventDefault(); const q = $('#q').value.trim(), t = $('#treffer'); if (!q) { t.textContent = ''; return; }
  t.textContent = 'Searching …';
  try {
    const l = await (await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&accept-language=en&q=' + encodeURIComponent(q))).json();
    t.innerHTML = l.length ? l.map((x, i) => `<button type="button" data-i="${i}">${esc(x.display_name)}</button>`).join('') : 'Nothing found. Please check the spelling or add the town.';
    t.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) return; const x = l[b.dataset.i]; t.textContent = ''; const name = x.display_name.split(',').slice(0, 2).join(',').trim();
      SITES.X = { id: 'X', name, kurz: name.length > 22 ? name.slice(0, 21) + '…' : name, lat: +x.lat, lon: +x.lon, farbe: '#00a888' }; S.ev = null; S.shift = null; S.t = null; ansicht('map'); zeichneOrte(); zeichneEreignis(false); waehleOrt('X', true); };
  } catch { t.textContent = 'The place search is not available right now.'; }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('#treffer').textContent = ''; });

starteGantt();
const h = decodeURIComponent(location.hash.slice(1));
ansicht(VIEWS.includes(h) ? h : 'map');
starteKarte();
if (h.startsWith('incident=')) waehleEreignis(h.slice(9));
if (h === 'tour') tourStart();
addEventListener('hashchange', () => location.reload()); // replaceState does not fire this event, only a URL typed by hand or a link does
