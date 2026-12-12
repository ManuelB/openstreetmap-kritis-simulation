// ---------- guided tour with speech ----------
// The script is in tour.json, one step per line. {flood.3} is replaced by the current estimate (hazard, years).
// Speech comes live from the browser (Web Speech API). There are no audio files.
const TOUR = JSON.parse($('#tour-daten').textContent);
const T = { an: false, i: 0, s: 0, pause: false, marke: 0, schritte: [], uhr: 0, rede: null };
const TEMPI = [[.75, 'Relaxed'], [.9, 'Easy'], [1, 'Normal'], [1.15, 'Brisk'], [1.3, 'Fast'], [1.5, 'Very fast']];
const merke = { get: (k) => { try { return localStorage.getItem('gisw-tour-' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('gisw-tour-' + k, v); } catch { /* works without storage */ } } };
const tempo = () => { const t = +merke.get('tempo'); return TEMPI.some(([x]) => x === t) ? t : 1; };
// Always the published model for the school, whatever is set on the Risks page
function wert(id, jahre) { const r = D.risiken.find((x) => x.id === id), alt = [S.T0, S.auto]; S.T0 = 10; S.auto = 0; const e = schaetze(r, SITES.S, +jahre); [S.T0, S.auto] = alt; return e; }
const fuelle = (t) => t.replace(/\{([\w-]+)\.(\d+)\}/g, (_, r, j) => proz(wert(r, j).p));
const bildeSchritte = () => TOUR.map((x) => ({ ...x, saetze: x.saetze.map(fuelle), punkte: x.punkte?.map((p) => p.map(fuelle)) }));

const stimmen = () => (window.speechSynthesis?.getVoices() || []).filter((v) => /^en\b/i.test(v.lang.replace('_', '-'))).sort((a, b) => b.localService - a.localService || /US$/i.test(b.lang) - /US$/i.test(a.lang) || a.name.localeCompare(b.name));
function stimme() { const l = stimmen(), w = merke.get('stimme'); if (w === 'off') return null; return l.find((v) => v.voiceURI === w) || l[0] || null; }
const AUSSPRACHE = [[/\bMCPS\b/g, 'M C P S'], [/\bGISW\b/g, 'G I S W'], [/\bAbitur\b/g, 'Ahbeetoor'], [/(\d) ?%/g, '$1 percent'], [/°F/g, ' degrees'], [/(\d):00\b/g, '$1'], [/ – /g, ', '], [/—/g, ', ']];
const gesprochen = (t) => AUSSPRACHE.reduce((x, [a, b]) => x.replace(a, b), t);
const lesezeit = (t) => Math.max(1600, t.length * 64) / tempo();
const dauerText = () => { const s = T.schritte.reduce((a, x) => a + x.saetze.reduce((u, t) => u + lesezeit(t) + 250, 0), 0) / 1e3; return `${Math.floor(s / 60)}:${String(Math.round(s % 60 / 5) * 5 % 60).padStart(2, '0')}`; };

function sprich(satz, fertig) {
  const marke = ++T.marke, v = stimme(); let erledigt = false;
  const weiter = () => { if (erledigt || marke !== T.marke) return; erledigt = true; clearTimeout(T.uhr); fertig(); };
  clearTimeout(T.uhr); window.speechSynthesis?.cancel();
  $('#tour-hinweis').textContent = v ? '' : merke.get('stimme') === 'off' ? 'Sound off' : 'No English voice in this browser';
  if (!v) { T.uhr = setTimeout(weiter, lesezeit(satz)); return; }
  const u = T.rede = new SpeechSynthesisUtterance(gesprochen(satz)); u.voice = v; u.lang = v.lang; u.rate = tempo(); // T.rede keeps the reference, otherwise Chrome may drop the end event
  u.onend = () => setTimeout(weiter, 220 / tempo());
  u.onerror = (e) => { if (marke !== T.marke) return; $('#tour-hinweis').textContent = `Speech not available (${e.error})`; T.uhr = setTimeout(weiter, lesezeit(satz)); };
  speechSynthesis.speak(u);
  T.uhr = setTimeout(weiter, lesezeit(satz) * 2.5 + 6000); // in case the browser never reports the end
}

function folie(st) {
  const el = $('#tour-folie'); el.hidden = !st.folie; if (!st.folie) return;
  const k = `<p class="leise">${esc(st.kapitel)}</p><h2>${esc(st.titel)}</h2>`;
  if (st.folie === 'zahlen') el.innerHTML = `<div>${k}<div class="tour-zahlen">${st.punkte.map(([z, t]) => `<div><b>${esc(z)}</b><p>${esc(t)}</p></div>`).join('')}</div></div>`;
  else if (st.folie === 'balken') el.innerHTML = `<div>${k}<p class="klein leise">Chance within 3 years. Dot: estimate. Line: 90% range. Scale 0 to 100%.</p><table class="tour-balken"><tbody>${st.risiken.map((id) => { const r = D.risiken.find((x) => x.id === id), a = wert(id, 3); return `<tr><th scope="row">${esc(r.name)}</th><td>${whisker(a, null, 'S', 260)}</td><td class="r">${proz(a.p)}</td></tr>`; }).join('')}</tbody></table></div>`;
  else el.innerHTML = `<div>${k}<dl class="tour-liste">${st.punkte.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div>`;
  if (st.q) el.firstChild.insertAdjacentHTML('beforeend', `<p class="klein leise">Sources: ${st.q.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(', ')}</p>`);
  el.scrollTop = 0;
}
const platz = (an) => { if (kartenBereit) { map.setPadding({ top: 0, left: 0, right: 0, bottom: an && innerWidth > 760 ? 190 : 0 }); map.resize(); } };
function buehne(st) {
  stopp(); folie(st); platz(true); S.site = 'S';
  if (st.ev && ERE[st.ev]) { waehleEreignis(st.ev); if (st.nah) zumOrt(SITES.S); }
  else if (S.ev || S.risk) { S.ev = S.t = S.shift = S.risk = null; neu(); zeichneEreignis(false); }
  history.replaceState(null, '', '#tour');
}
function satz() {
  const st = T.schritte[T.i], t = st.saetze[T.s]; $('#tour-text').textContent = t;
  $$('#tour-folie .tour-liste > div, #tour-folie .tour-zahlen > div').forEach((d, i) => d.classList.toggle('an', st.markiere?.[T.s] === i));
  $('#tour-folie .an')?.scrollIntoView({ block: 'nearest' });
  const b = st.bei?.[T.s]; if (b?.play && ERE[S.ev]?.verlauf) { S.t = null; spiele(ERE[S.ev], b.play / tempo()); }
  sprich(t, () => { if (T.s < st.saetze.length - 1) { T.s++; satz(); } else if (T.i < T.schritte.length - 1) zeigeSchritt(T.i + 1); else tourEnde(true); });
}
function zeigeSchritt(i) {
  T.i = Math.max(0, Math.min(T.schritte.length - 1, i)); T.s = 0; T.pause = false; const st = T.schritte[T.i];
  $('#tour-steuer').hidden = false; $('#tour-titel').textContent = st.titel; $('#tour-titel').hidden = !!st.folie; $('#tour-kapitel').textContent = `${st.kapitel}, ${T.i + 1} of ${T.schritte.length}`;
  $('#tour-beleg').textContent = st.beleg || ''; $('#tour-beleg').hidden = !st.beleg;
  $('#tour-pause').textContent = 'Pause'; $('#tour-zurueck').disabled = !T.i; $('#tour-weiter').textContent = T.i === T.schritte.length - 1 ? 'Finish' : 'Next';
  $('#tour-balken').innerHTML = T.schritte.map((x, k) => `<button data-i="${k}" class="${k < T.i ? 'war' : k === T.i ? 'ist' : ''}" title="${esc(x.titel)}" aria-label="${esc(x.titel)}"${k === T.i ? ' aria-current="step"' : ''}></button>`).join('');
  buehne(st); satz();
}
function tourPause() { T.pause = !T.pause; $('#tour-pause').textContent = T.pause ? 'Resume' : 'Pause'; if (T.pause) { T.marke++; clearTimeout(T.uhr); window.speechSynthesis?.cancel(); stopp(); } else satz(); }
function tourEnde(fertig) {
  T.an = false; T.marke++; clearTimeout(T.uhr); window.speechSynthesis?.cancel(); stopp();
  document.body.classList.remove('tour'); $('#tour').hidden = $('#tour-folie').hidden = true; S.ev = S.t = S.shift = S.risk = null; platz(false); zeichneEreignis(false);
  ansicht(fertig ? 'risks' : 'map');
}
const tempoHtml = (id) => `<select id="${id}" data-tempo aria-label="Speaking speed">${TEMPI.map(([x, n]) => `<option value="${x}"${x === tempo() ? ' selected' : ''}>${n} (${x}×)</option>`).join('')}</select>`;
function wahl() {
  const l = stimmen(), v = stimme();
  $('#tour-wahl').innerHTML = `<div class="reihe" style="align-items:end"><label>Voice<br><select id="tour-stimme">${l.map((x) => `<option value="${esc(x.voiceURI)}"${v === x ? ' selected' : ''}>${esc(x.name)}, ${esc(x.lang)} (${x.localService ? 'on this device' : 'online'})</option>`).join('')}<option value="off"${v ? '' : ' selected'}>No sound, text only</option></select></label>
   <label>Speaking speed<br>${tempoHtml('tour-tempo1')}</label>${v ? '<button id="tour-probe">Try it</button>' : ''}</div>
   <p>Running time at this speed: about <b id="tour-dauer">${dauerText()}</b> minutes.</p>
   ${!l.length ? '<p class="klein">This browser offers no English voice, so the tour runs as text. Firefox, Edge, Safari and phones usually have one.</p>' : ''}
   ${v && !v.localService ? '<p class="klein">This voice runs online: the browser sends the spoken text to its provider.</p>' : ''}`;
}
function tourStart() {
  T.schritte = bildeSchritte(); T.an = true; T.marke++; window.speechSynthesis?.cancel(); ansicht('map'); document.body.classList.add('tour'); fenster(JETZT - 5 * JAHR, JETZT + 240 * 864e5);
  const kap = [...new Set(T.schritte.map((x) => x.kapitel))];
  $('#tour').hidden = false; $('#tour-steuer').hidden = true; const f = $('#tour-folie'); f.hidden = false;
  f.innerHTML = `<div><h2>The three-minute risk tour</h2><p class="einleitung">What can go wrong at a German school in Maryland, what already did, and what may come by the end of 2029. The jokes are ours. The facts have sources. This is a private project, not a publication of the school.</p>
   <div id="tour-wahl"></div><div class="reihe"><button id="tour-los" class="haupt">Start the tour</button>${kap.slice(1).map((k) => `<button data-kap="${esc(k)}">From “${esc(k)}”</button>`).join('')}<button data-ende>Cancel</button></div></div>`;
  wahl(); $('#tour-los').focus();
}
function setzeTempo(x) {
  merke.set('tempo', x); $$('[data-tempo]').forEach((s) => { s.value = x; });
  if ($('#tour-dauer')) $('#tour-dauer').textContent = dauerText();
  if (T.an && !$('#tour-steuer').hidden && !T.pause) satz(); // repeats the current sentence at the new speed
}
$('#tour-tempo').innerHTML = tempoHtml('tour-tempo2');
$('#b-tour').onclick = () => T.an ? tourEnde() : tourStart();
$('#tour-folie').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'tour-los') zeigeSchritt(0); else if (b.id === 'tour-probe') { sprich('Good morning. First period is at 8:10. We are a German school, so it is already 8:05.', () => {}); } else if (b.dataset.kap) zeigeSchritt(T.schritte.findIndex((x) => x.kapitel === b.dataset.kap)); else if ('ende' in b.dataset) tourEnde(); });
document.addEventListener('change', (e) => { if (e.target.id === 'tour-stimme') { merke.set('stimme', e.target.value); wahl(); $('#tour-stimme').focus(); } else if (e.target.dataset && 'tempo' in e.target.dataset) setzeTempo(e.target.value); });
$('#tour-steuer').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) zeigeSchritt(+b.dataset.i); else if (b.id === 'tour-zurueck') zeigeSchritt(T.i - 1); else if (b.id === 'tour-weiter') T.i === T.schritte.length - 1 ? tourEnde(true) : zeigeSchritt(T.i + 1); else if (b.id === 'tour-pause') tourPause(); else if (b.id === 'tour-ende') tourEnde(); });
$('nav').addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (T.an && b) { tourEnde(); ansicht(b.dataset.v); } }, true);
document.addEventListener('keydown', (e) => { if (!T.an || $('#tour-steuer').hidden || e.target.closest('input,select,textarea')) return; if (e.key === 'ArrowRight' && T.i < T.schritte.length - 1) zeigeSchritt(T.i + 1); else if (e.key === 'ArrowLeft') zeigeSchritt(T.i - 1); else if (e.key === 'Escape') tourEnde(); else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); tourPause(); } });
addEventListener('pagehide', () => window.speechSynthesis?.cancel());
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { if (T.an && $('#tour-wahl')) wahl(); };
