// ---------- left column: hazards at the selected place ----------
const jahrVonBis = (r) => r.bis ? r.seit.slice(0, 4) + ' to ' + jahrVon(ms(r.bis) - 864e5) : 'since ' + r.seit.slice(0, 4);
const mz = (n, w) => `${nf(n)} ${w}${n === 1 ? '' : 's'}`;
const grundlage = (r, e) => r.art === 'messreihe' ? (r.reihe === 'twarn' ? `${mz(e.n, 'warning')} in ${nf(e.T)} years` : `${mz(e.n, 'episode')} in ${nf(e.T)} years, ${r.reihe === 'air' ? 'county monitors' : 'Dulles Airport'}`)
  : r.art === 'rate' ? 'published statistics' : r.art === 'anteilig' ? `${mz(e.alle, 'county outage')} ${jahrVonBis(r)}, by share of customers` : e.jahre ? `in ${e.jahre} of ${e.T} years` : e.n && e.n === e.alle && e.liste.every((q) => q.stadtweit) ? `${mz(e.n, 'county-wide incident')} ${jahrVonBis(r)}` : `${e.n} of ${mz(e.alle, 'county incident')} ${jahrVonBis(r)} reached ${S.site === 'S' ? 'the school area' : 'this place'}`;
const jahreText = (h) => h === 1 ? 'one year' : h + ' years';
function zeichneLinks() {
  const s = SITES[S.site], ok = imGebiet(s);
  const l = D.risiken.map((r) => { const e = schaetze(r, s); return { r, e, st: stufe(r, e.lam) }; }).sort((a, b) => RANG.indexOf(b.st) - RANG.indexOf(a.st) || b.e.p - a.e.p);
  $('#links').innerHTML = `<div class="standorte" role="group" aria-label="Place">${orte().map((o) => `<button class="${o.id}" data-s="${o.id}" aria-pressed="${o.id === S.site}"><i class="punkt"></i>${esc(o.id === 'S' ? 'German International School' : o.kurz)}</button>`).join('')}</div>
   <div class="horizont" role="group" aria-label="Time span"><span class="klein leise">Probability of happening at least once within</span>${[1, 3, 5, 10].map((h) => `<button data-h="${h}" aria-pressed="${h === S.H}">${h}</button>`).join('')}<span class="klein leise">years</span></div>
   ${ok ? l.map(({ r, e, st }) => `<button class="risiko" data-r="${r.id}" aria-pressed="${r.id === S.risk}">
     <span class="kopf"><span>${esc(r.name)}</span><span class="p">${proz(e.p)}</span></span>
     ${whisker(e, schnitt(r, e), s.id)}
     <span class="klein leise"><i class="punkt" style="--s:${STUFE[st]}"></i> Risk level ${st}. ${grundlage(r, e)}</span></button>`).join('') + `<p class="klein leise" style="padding:12px 14px">The percentage is the probability that the event happens at least once within the chosen time span, counted from today. Sorted by risk level, which combines frequency and severity (BSI 200-3). Dot: estimate. Line: range that contains the true value with 90% probability. Gray tick: average place in the county. Scale 0 to 100%.</p>`
   : `<p style="padding:14px">This place is outside Montgomery County, Maryland. The catalog has no incidents for it, so there are no probabilities here. The city model, the search for services and moving a past incident here still work.</p>`}`;
}
$('#links').addEventListener('click', (ev) => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.s) waehleOrt(b.dataset.s, true);
  else if (b.dataset.h) { S.H = +b.dataset.h; merken(); neu(); }
  else if (b.dataset.r) { stopp(); S.risk = S.risk === b.dataset.r ? null : b.dataset.r; S.ev = null; S.t = null; S.shift = null; zeichneLinks(); zeichneGantt(); zeichneDetail(); zeichneEreignis(false); }
});

// ---------- right column: incident or hazard ----------
const quellen = (q) => `<ul class="klein" style="padding-left:18px;margin-top:4px">${q.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul>`;
const entfernt = (e, s) => { const d = e.fl.d(pos(s)); return d <= 0 ? '<b>inside the affected area</b>' : `${meilen(d)} from the edge of the area`; };
// Weekday, 8 a.m. to 4 p.m., September to mid-June: a rough stand-in for the school calendar
function schulzeit(e) {
  if (e.start.length === 10 || e.b - e.a > 864e5) return null;
  const p = Object.fromEntries(TEILE.formatToParts(e.a).map((x) => [x.type, +x.value])), w = new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay();
  return w > 0 && w < 6 && p.hour >= 8 && p.hour < 16 && (p.month > 8 || p.month < 6 || (p.month === 6 && p.day <= 15));
}
function zeichneDetail() {
  const el = $('#detail'), e = ERE[S.ev], r = D.risiken.find((x) => x.id === S.risk);
  el.hidden = !e && !r; if (el.hidden) { map?.resize(); return; }
  const zu = '<button class="zu" data-zu aria-label="Close panel">Close</button>';
  if (!e) {
    const s = SITES[S.site], x = schaetze(r, s), ok = imGebiet(s), a = ok ? schnitt(r, x) : null, m = D.messreihen[r.reihe];
    const li = r.art === 'messreihe' ? m.ereignisse.slice().reverse().map((q) => `<li>${datum(q[0])}${q[1] != null ? `: ${nf(q[1], m.einheit === 'AQI' ? 0 : 1)} ${m.einheit}` : ''}</li>`).join('') : x.liste.slice().sort((p, q) => q.a - p.a).map((q) => `<li><a href="#" data-e="${esc(q.id)}">${esc(q.titel)}</a>, ${datum(q.start.slice(0, 10))}${r.art === 'anteilig' ? `, ${proz(anteil(q))} of customers` : ''}</li>`).join('');
    const kopf = r.art === 'messreihe' ? 'Recorded episodes' : r.art === 'anteilig' ? 'Outages included' : `Incidents that reached ${s.id === 'S' ? 'the school area' : 'this place'}`;
    el.innerHTML = `${zu}<h2>${esc(r.name)}</h2><p class="klein leise">BSI threat ${esc(r.g)}</p><p style="margin-top:10px">${esc(r.text)}</p>
     ${ok ? `<div class="kasten"><div class="gross">${proz(x.p)}</div><p><b>Probability of at least one event within ${jahreText(S.H)}</b>, counted from today. Long-term average: ${rhythmus(x.lam)}. 90% range of the estimate: ${bereich(x)}.</p>${a != null ? `<p class="klein leise" style="margin-top:4px">Same probability for an average place in the county: ${proz(a)}.</p>` : ''}</div>` : ''}
     <h3 style="margin-top:14px">What it means for the school day</h3><p>${esc(r.folgen)}</p>
     <p class="klein leise" style="margin-top:6px">Parts of a U.S. school emergency plan that cover this: ${r.eop.map((q) => esc(q.toLowerCase())).join(', ')}.</p>
     ${li ? `<h3 style="margin-top:14px">${kopf}</h3><ul class="klein" style="padding-left:18px;max-height:220px;overflow:auto">${li}</ul>` : r.art === 'katalog' ? '<p class="klein leise" style="margin-top:10px">No recorded incident reached this place. The estimate comes from how often such incidents happen in the county and how large the affected areas were.</p>' : ''}
     <h3 style="margin-top:14px">How reliable is this?</h3><p class="klein leise">${esc(r.hinweis)}</p><h3 style="margin-top:14px">Data sources</h3>${quellen(r.q)}`;
  } else {
    const sc = S.shift && SITES[S.shift], sz = schulzeit(e), lokal = e.fl && e.fl.typ !== 'county', ende = e.end && e.end !== e.start && !(e.std == null && e.b - e.a < 36e5);
    el.innerHTML = `${zu}<h2>${esc(e.titel)}</h2><p class="klein leise">${datum(e.start, true)}${ende ? ' to ' + (e.end.slice(0, 10) === e.start.slice(0, 10) && e.end.length > 10 ? datum(e.end).split(', ').pop() : datum(e.end, true)) : ''}</p>
     ${sc ? `<div class="kasten"><b>What-if scenario.</b> The affected area has been moved to ${sc.id === 'S' ? 'the school' : esc(sc.name)}. It did not happen there like this.</div>` : ''}
     <p style="margin-top:10px">${esc(e.text)}</p>
     ${e.notizen?.length ? `<h3 style="margin-top:12px">Weather service notes</h3><ul class="klein" style="padding-left:18px;margin-top:4px;display:grid;gap:5px">${e.notizen.map(([d, t]) => `<li>${esc(t)} <span class="leise">(${nf(d, 1)} miles from the school)</span></li>`).join('')}</ul>` : ''}
     ${e.verlauf ? verlaufHtml(e) : ''}
     <dl>${e.std != null ? `<dt>Duration</dt><dd>${dauer(e.std)}</dd>` : ''}${e.zahl ? `<dt>${esc(e.zahl[0])}</dt><dd>${esc(e.zahl[1])}</dd>` : ''}
      ${e.unklar ? `<dt>Share of county</dt><dd>${proz(anteil(e))} of customers</dd>` : ''}
      ${lokal ? `<dt>Area</dt><dd>${qmeilen(e.fl.km2)}${e.geschaetzt ? ', estimated' : ''}</dd>` : ''}
      ${e.referenz || !e.fl ? '' : `<dt>${S.site === 'S' ? 'School' : esc(SITES[S.site].kurz)}</dt><dd>${e.unklar ? 'not known whether affected' : e.stadtweit ? 'county-wide' : entfernt(e, SITES[S.site])}</dd>`}
      ${sz == null ? '' : `<dt>School hours</dt><dd>${sz ? 'began on a weekday, 8 a.m. to 4 p.m., in the school year' : 'began outside usual school hours'}</dd>`}</dl>
     <div class="reihe"><button data-zoom>Show in timeline</button>${e.fl ? (lokal && e.fl.box ? '<button data-nah>View in 3D</button><button data-flug>Whole area</button>' : '<button data-flug>Show on map</button>') : ''}</div>
     ${lokal ? `<h3 style="margin-top:16px">What if it happened here?</h3><div class="reihe" style="margin-top:6px">${orte().map((s) => `<button class="${s.id}" data-sh="${s.id}" aria-pressed="${S.shift === s.id}"><i class="punkt"></i> ${esc(s.kurz)}</button>`).join('')}${S.shift ? '<button data-sh="">Back to the original</button>' : ''}</div>` : ''}
     ${e.hinweis ? `<p class="klein leise" style="margin-top:14px">${esc(e.hinweis)}</p>` : ''}
     <h3 style="margin-top:14px">Sources</h3>${quellen(e.q)}`;
  }
  map?.resize();
}
const standBei = (e, t) => { let v = e.verlauf[0]; for (const p of e.verlauf) if (ms(p[0]) <= t) v = p; return v; };
const VA = (e) => ms(e.verlauf[0][0]), VB = (e) => ms(e.verlauf.at(-1)[0]) + STD;
function verlaufHtml(e) {
  const a = VA(e), z = VB(e), t = S.t ?? a, v = standBei(e, t), max = Math.max(...e.verlauf.map((p) => p[1])), W = 316, H = 70, X = (q) => (q - a) / (z - a) * W, Y = (q) => H - q / max * (H - 6);
  let d = `M0 ${Y(e.verlauf[0][1])}`; for (const p of e.verlauf.slice(1)) d += `H${X(ms(p[0])).toFixed(1)}V${Y(p[1]).toFixed(1)}`; d += `H${W}`;
  return `<div class="kasten"><div class="gross" id="vz">${nf(v[1])}</div><p id="vt">${esc(e.verlaufName)}, ${moment(t)}</p>
   <svg viewBox="0 0 ${W} ${H}" width="100%" style="margin-top:8px;display:block;overflow:visible" aria-hidden="true"><path d="${d}V${H}H0Z" fill="var(--licht)" opacity=".14"/><path d="${d}" fill="none" stroke="var(--licht)" stroke-width="2"/><line id="vl" x1="${X(t)}" x2="${X(t)}" y1="0" y2="${H}" stroke="var(--text)" stroke-width="2"/></svg>
   <input type="range" id="vr" min="${a}" max="${z}" step="900000" value="${t}" aria-label="Point in time">
   <div class="reihe"><button data-play>${spielt ? 'Pause' : 'Play'}</button><span class="klein leise">Highest value per hour</span></div></div>`;
}
let spielt = null;
function setzeT(t) {
  const e = ERE[S.ev]; if (!e?.verlauf) return; S.t = t; const v = standBei(e, t);
  $('#vz').textContent = nf(v[1]); $('#vt').textContent = `${e.verlaufName}, ${moment(t)}`;
  const x = (t - VA(e)) / (VB(e) - VA(e)) * 316; $('#vl').setAttribute('x1', x); $('#vl').setAttribute('x2', x); $('#vr').value = t; zeichneGantt();
}
function stopp() { clearInterval(spielt); spielt = null; const b = $('[data-play]'); if (b) b.textContent = 'Play'; }
$('#detail').addEventListener('input', (ev) => { if (ev.target.id === 'vr') { stopp(); setzeT(+ev.target.value); } });
$('#detail').addEventListener('click', (ev) => {
  const b = ev.target.closest('button,a[data-e]'); if (!b) return; const e = ERE[S.ev];
  if ('zu' in b.dataset) { stopp(); if (S.ev) { S.ev = S.t = S.shift = null; history.replaceState(null, '', location.pathname + location.search); } else S.risk = null; neu(); zeichneEreignis(false); }
  else if (b.dataset.e) { ev.preventDefault(); waehleEreignis(b.dataset.e); }
  else if ('zoom' in b.dataset) { const w = Math.max(e.b - e.a, 864e5); fenster(e.a - w * .6, e.b + w * .6); }
  else if ('flug' in b.dataset) zeichneEreignis('ganz');
  else if ('nah' in b.dataset) zeichneEreignis('nah');
  else if ('sh' in b.dataset) { S.shift = b.dataset.sh || null; zeichneDetail(); zeichneEreignis(true); }
  else if ('play' in b.dataset) { if (spielt) return stopp(); spiele(e); }
});
function spiele(e, dauerMs = 12000) {
  const b = $('[data-play]'); if (b) b.textContent = 'Pause'; if (S.t == null || S.t >= VB(e) - 1) setzeT(VA(e));
  const t0 = performance.now(), s0 = S.t; // fixed length for the whole course, independent of the frame rate
  spielt = setInterval(() => { const n = s0 + (performance.now() - t0) / dauerMs * (VB(e) - VA(e)); if (n >= VB(e)) { setzeT(VB(e)); stopp(); } else setzeT(n); }, 100);
}

// ---------- view: risks ----------
const IAD = [-77.4475, 38.9349];
function zeichneRisiken() {
  const rs = D.risiken.map((r) => ({ r, e: schaetze(r, SITES.S) }));
  const mx = [3, 2, 1, 0].map((z) => `<div class="ach">${SCHAD[z]}</div>` + [0, 1, 2, 3].map((sp) => { const st = MATRIX[z][sp]; return `<div><div class="stufe"><i style="background:${STUFE[st]}"></i>${st}</div>${rs.filter(({ r, e }) => schad(r) === z && klasse(e.lam) === sp).map(({ r }) => `<div class="ein"><i class="punkt S"></i><span>${esc(r.name)}</span></div>`).join('')}</div>`; }).join('')).join('');
  const sortiert = rs.slice().sort((a, b) => RANG.indexOf(stufe(b.r, b.e.lam)) - RANG.indexOf(stufe(a.r, a.e.lam)) || b.e.p - a.e.p);
  $('#v-risks').innerHTML = `<div class="seite">
   <div><h2>How likely is each hazard at the school?</h2><p class="einleitung">The estimates rest on documented incidents and measurements. Each percentage is the probability that the event reaches the school area at least once within the chosen time span, counted from today. Example: 50% within 5 years means that it is as likely to happen as not during those 5 years. It does not mean 50% every year. Whether teaching stops then depends on preparation, time of day and season.</p></div>
   <form class="stell" id="stell"><label>Probability within<select name="H">${[1, 3, 5, 10].map((h) => `<option value="${h}" ${h === S.H ? 'selected' : ''}>${h === 1 ? '1 year' : h + ' years'}</option>`).join('')}</select></label>
     <label>Backup power, hours<input type="number" name="auto" min="0" max="720" value="${S.auto || 0}"></label>
     <label>Weight of county data, years<input type="number" name="T0" min="1" max="50" value="${S.T0}"></label></form>
   <section><h3>All hazards</h3><p class="klein leise">Dot: estimate. Line: 90% range. Gray tick: average place in the county. A dash means that the value applies to the whole county or is a published average. With backup power entered, only long outages that lasted longer count.</p><div class="tab"><table>
    <thead><tr><th>Hazard</th><th style="min-width:190px">0 to 100%</th><th class="r">Probability within ${jahreText(S.H)}</th><th class="r">Same, county average</th><th>Frequency</th><th>Severity</th><th>Risk level</th><th>School emergency plan</th></tr></thead><tbody>
    ${sortiert.map(({ r, e }) => { const a = schnitt(r, e); return `<tr><td><a href="#" data-r="${r.id}">${esc(r.name)}</a><br><span class="klein leise">${esc(grundlage(r, e))}</span></td><td>${whisker(e, a, 'S', 200)}</td>
      <td class="r"><b>${proz(e.p)}</b><br><span class="klein leise" style="white-space:nowrap">${bereich(e)}</span></td><td class="r">${a == null ? '<span class="leise">–</span>' : proz(a)}</td><td>${HAEUF[klasse(e.lam)]}</td>
      <td><select data-sev="${r.id}" aria-label="Severity of ${esc(r.name)}">${SCHAD.map((x, i) => `<option value="${i}" ${i === schad(r) ? 'selected' : ''}>${x}</option>`).join('')}</select></td>
      <td><span class="st"><i class="punkt" style="--s:${STUFE[stufe(r, e.lam)]}"></i>${stufe(r, e.lam)}</span></td><td class="klein">${r.eop.map(esc).join(', ')}</td></tr>`; }).join('')}</tbody></table></div></section>
   <section><h3>Risk matrix following BSI Standard 200-3</h3><p class="klein leise">Frequency comes from the data. Severity is a proposal that you can change in the table above.</p><div class="tab"><div class="matrix">${mx}<div class="ach"></div>${HAEUF.map((h, i) => `<div class="ach"><b>${h}</b><br>${['at most every 5 years', 'every 5 years to yearly', 'yearly to monthly', 'several times a month'][i]}</div>`).join('')}</div></div></section>
   <section><h3>Weather extremes at Dulles Airport</h3><p class="klein leise">Highest daily value per year. Highlighted years reached the threshold. The station is ${meilen(dist(IAD, pos(SITES.S)))} from the school; storms can differ a lot over that distance.</p><div class="drei">${['heat', 'snow', 'gust', 'rain'].map(jahresbild).join('')}</div></section>
   <section><h3>Air quality in Montgomery County</h3><p class="klein leise">Worst daily air quality index per year. Values above 150 are unhealthy for everyone. 2026 runs to the end of March.</p><div class="drei">${jahresbild('air')}</div></section>
   <section><h3>Hours without power per county customer</h3>${saidiBild()}</section>
  </div>`;
}
function jahresbild(id) {
  const m = D.messreihen[id], W = 380, H = 170, n = m.jahresmax.length, Y0 = m.min, Y1 = Math.max(m.schwelle, ...m.jahresmax.map((x) => x[1])) * 1.04, Y = (v) => H - 22 - (Math.max(v, Y0) - Y0) / (Y1 - Y0) * (H - 34), b = (W - 34) / n, k = m.einheit === 'AQI' ? 0 : 1;
  return `<figure><figcaption><b>${esc(m.name)}</b><br><span class="klein leise">Threshold ${nf(m.schwelle)} ${m.einheit}, ${mz(m.ereignisse.length, 'episode')} in ${nf(m.jahre)} years</span></figcaption><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(m.name)} per year">
   ${m.ticks.filter((t) => t <= Y1).map((t) => `<line x1="30" x2="${W}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--linie)"/><text x="26" y="${Y(t) + 4}" font-size="12" text-anchor="end">${t}</text>`).join('')}
   ${m.jahresmax.map(([j, v, d], i) => `<g data-tip="${esc(`<b>${nf(v, k)} ${m.einheit}</b><br>${datum(d)}`)}"><rect x="${32 + i * b}" y="0" width="${b}" height="${H - 20}" fill="transparent"/><rect x="${33 + i * b}" y="${Y(v)}" width="${Math.max(1, b - 2)}" height="${Math.max(0, Y(Y0) - Y(v))}" rx="1.5" fill="${v >= m.schwelle ? 'var(--licht)' : '#5b6a77'}"/></g>${j % (n > 20 ? 10 : 5) === 0 ? `<text x="${32 + (i + .5) * b}" y="${H - 5}" font-size="12" text-anchor="middle">${j}</text>` : ''}`).join('')}
   <line x1="30" x2="${W}" y1="${Y(m.schwelle)}" y2="${Y(m.schwelle)}" stroke="var(--krit)" stroke-width="1.5"/></svg></figure>`;
}
function saidiBild() {
  const d = D.saidi, W = 760, H = 210, max = Math.max(...d.map((x) => x.b)) * 1.12, b = (W - 44) / d.length, Y = (v) => H - 24 - v / max * (H - 40);
  return `<p class="klein leise">${esc(D.saidiText)}</p><svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:900px;margin-top:10px" role="img" aria-label="Hours without power per customer and year">${[0, 2, 4, 6].filter((t) => t < max).map((t) => `<line x1="36" x2="${W}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--linie)"/><text x="30" y="${Y(t) + 4}" font-size="13" text-anchor="end">${t}</text>`).join('')}${d.map((x, i) => `<rect x="${42 + i * b}" y="${Y(x.b)}" width="${b - 12}" height="${Y(0) - Y(x.b)}" rx="2" fill="var(--licht)"/><text x="${42 + i * b + (b - 12) / 2}" y="${Y(x.b) - 6}" font-size="13" text-anchor="middle" style="fill:var(--text)">${nf(x.b, 1)}</text><text x="${42 + i * b + (b - 12) / 2}" y="${H - 5}" font-size="13" text-anchor="middle">${x.j}</text>`).join('')}</svg>`;
}
$('#v-risks').addEventListener('change', (e) => { const t = e.target; if (t.dataset.sev) S.sev[t.dataset.sev] = +t.value; else if (t.name === 'H') S.H = +t.value; else if (t.name === 'T0') S.T0 = Math.max(1, Math.min(50, +t.value || 10)); else if (t.name === 'auto') S.auto = Math.max(0, +t.value || 0); const n = t.name, v = t.dataset.sev; merken(); neu(); (v ? $(`[data-sev="${v}"]`) : $(`#stell [name="${n}"]`))?.focus(); });
$('#v-risks').addEventListener('submit', (e) => e.preventDefault());
$('#v-risks').addEventListener('click', (e) => { const a = e.target.closest('a[data-r]'); if (a) { e.preventDefault(); stopp(); S.risk = a.dataset.r; S.ev = S.t = S.shift = null; zeichneEreignis(false); ansicht('map'); } });
