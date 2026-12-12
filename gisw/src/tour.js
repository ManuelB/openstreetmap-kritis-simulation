// ---------- guided tour with speech ----------
// The script is in tour.json, one step per line. {flood.3} is replaced by the current estimate (hazard, years).
// A | in a sentence is a beat: the voice stops, then the punchline appears and is spoken a little slower. Afterwards there is room to laugh.
// A part that starts with a quotation mark is another character and gets a higher voice.
// Speech comes live from the browser (Web Speech API). There are no audio files.
const TOUR = JSON.parse($('#tour-daten').textContent);
const T = { an: false, i: 0, s: 0, pause: false, marke: 0, schritte: [], uhr: 0, rede: null };
const TEMPI = [[1, 'Normal'], [1.5, 'Fast'], [2, 'Very fast']];
const merke = { get: (k) => { try { return localStorage.getItem('gisw-tour-' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('gisw-tour-' + k, v); } catch { /* works without storage */ } } };
const tempo = () => { const t = +merke.get('tempo'); return TEMPI.some(([x]) => x === t) ? t : 1; };
// Always the published model for the school, whatever is set on the Risks page
function wert(id, jahre) { const r = D.risiken.find((x) => x.id === id), alt = [S.T0, S.auto]; S.T0 = 10; S.auto = 0; const e = schaetze(r, SITES.S, +jahre); [S.T0, S.auto] = alt; return e; }
const fuelle = (t) => t.replace(/\{([\w-]+)\.(\d+)\}/g, (_, r, j) => proz(wert(r, j).p));
const bildeSchritte = () => TOUR.map((x) => ({ ...x, saetze: x.saetze.map(fuelle), punkte: x.punkte?.map((p) => p.map(fuelle)) }));

// Without a voice list the device decides on its own (common on Android)
const STANDARD = { standard: true, name: 'Device voice', lang: 'en-US', voiceURI: 'standard', localService: true };
const stimmen = () => window.speechSynthesis && !speechSynthesis.getVoices().length ? [STANDARD] : (window.speechSynthesis?.getVoices() || []).filter((v) => /^en\b/i.test(v.lang.replace('_', '-'))).sort((a, b) => b.localService - a.localService || /US$/i.test(b.lang) - /US$/i.test(a.lang) || a.name.localeCompare(b.name));
function stimme() { const l = stimmen(), w = merke.get('stimme'); if (w === 'off') return null; return l.find((v) => v.voiceURI === w) || l[0] || null; }
const AUSSPRACHE = [[/\bMCPS\b/g, 'M C P S'], [/\bGISW\b/g, 'G I S W'], [/\bAbitur\b/g, 'Ahbeetoor'], [/(\d) ?%/g, '$1 percent'], [/°F/g, ' degrees'], [/(\d):00\b/g, '$1'], [/ – /g, ', '], [/—/g, ', ']];
const gesprochen = (t) => AUSSPRACHE.reduce((x, [a, b]) => x.replace(a, b), t);
const lesezeit = (t) => Math.max(900, t.length * 64) / tempo();
const BEAT = 350, ATEM = 250, LACHEN = 600; // pauses in milliseconds at normal speed: before a punchline, after a plain sentence, after a punchline
const teile = (t) => t.split('|').map((x) => x.trim());
const satzzeit = (t) => { const p = teile(t); return p.reduce((u, x) => u + lesezeit(x), 0) + ((p.length - 1) * BEAT + (p.length > 1 ? LACHEN : ATEM)) / tempo(); };
const dauerText = () => { const s = T.schritte.reduce((a, x) => a + x.saetze.reduce((u, t) => u + satzzeit(t), 0), 0) / 1e3; return `${Math.floor(s / 60)}:${String(Math.round(s % 60 / 5) * 5 % 60).padStart(2, '0')}`; };

// Speaks one sentence part by part. zeige(n) is called when the first n parts may be visible.
function vortrag(text, zeige, fertig, k = 0) {
  const p = teile(text); zeige(k + 1);
  sprich(p[k], k > 0, () => { const ende = k === p.length - 1; T.uhr = setTimeout(() => ende ? fertig() : vortrag(text, zeige, fertig, k + 1), (ende ? p.length > 1 ? LACHEN : ATEM : BEAT) / tempo()); });
}
// Phones are picky: speak() right after cancel() can be lost, the voice list can be empty, and a listed voice may not be installed.
// So cancel() runs only if something is speaking, with a short gap after it. If nothing starts, the device voice gets a second try, then the tour goes on as text.
const NICHTS = 5000; // milliseconds without a start
const tonHinweis = (t) => { $('#tour-hinweis').textContent = t; if ($('#tour-ton')) $('#tour-ton').textContent = t; };
function sprich(satz, pointe, fertig, versuch = 1) {
  const marke = ++T.marke, v = T.stumm ? null : stimme(), syn = window.speechSynthesis; let erledigt = false, lief = false, aus = false;
  const weiter = () => { if (erledigt || marke !== T.marke) return; erledigt = true; clearTimeout(T.uhr); fertig(); };
  const alsText = (t) => { T.stumm = true; tonHinweis(t); T.uhr = setTimeout(weiter, lesezeit(satz)); };
  clearTimeout(T.uhr); const belegt = syn && (syn.speaking || syn.pending); if (belegt) syn.cancel();
  if (!T.stumm) tonHinweis(v ? '' : merke.get('stimme') === 'off' ? 'Sound off' : 'No English voice in this browser');
  if (!v) { T.uhr = setTimeout(weiter, lesezeit(satz)); return; }
  const u = T.rede = new SpeechSynthesisUtterance(gesprochen(satz)); // T.rede keeps the reference, otherwise Chrome may drop the end event
  if (versuch === 1 && !v.standard && !T.geraet) u.voice = v;
  u.lang = v.lang.replace('_', '-'); u.rate = tempo() * (pointe ? .93 : 1); u.pitch = /^[„“]/.test(satz) ? 1.25 : 1;
  const nochmal = (grund) => { if (marke !== T.marke || erledigt || aus) return; aus = true; clearTimeout(T.uhr); if (versuch === 1) { syn.cancel(); T.uhr = setTimeout(() => sprich(satz, pointe, fertig, 2), 300); T.marke++; } else { syn.cancel(); alsText(grund); } };
  u.onstart = u.onboundary = () => { if (lief || aus || marke !== T.marke) return; lief = true; if (versuch === 2) T.geraet = true; clearTimeout(T.uhr); T.uhr = setTimeout(weiter, lesezeit(satz) * 2.5 + 6000); }; // in case the browser never reports the end
  u.onend = () => { if (!aus) weiter(); };
  u.onerror = (e) => nochmal(`Speech not available (${e.error})`);
  const los = () => { syn.speak(u); T.uhr = setTimeout(() => nochmal('No sound from this device. Please check the media volume and the text-to-speech settings.'), NICHTS); };
  if (belegt) T.uhr = setTimeout(los, 250); else los(); // the first sentence starts directly, because phones allow speech only right after a tap
}

function folie(st) {
  const el = $('#tour-folie'); el.hidden = !st.folie; if (!st.folie) return;
  const k = `<p class="leise">${esc(st.kapitel)}</p><h2>${esc(st.titel)}</h2>`;
  if (st.folie === 'zahlen') el.innerHTML = `<div>${k}<div class="tour-zahlen">${st.punkte.map(([z, t]) => `<div><b>${esc(z)}</b><p>${esc(t)}</p></div>`).join('')}</div></div>`;
  else if (st.folie === 'balken') el.innerHTML = `<div>${k}<p class="klein leise">Probability that it happens at least once in the next 3 years. Dot: estimate. Line: 90% range. Scale 0 to 100%.</p><table class="tour-balken"><tbody>${st.risiken.map((id) => { const r = D.risiken.find((x) => x.id === id), a = wert(id, 3); return `<tr><th scope="row">${esc(r.name)}</th><td>${whisker(a, null, 'S', 260)}</td><td class="r">${proz(a.p)}</td></tr>`; }).join('')}</tbody></table></div>`;
  else el.innerHTML = `<div>${k}<dl class="tour-liste">${st.punkte.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div>`;
  if (st.q) el.firstChild.insertAdjacentHTML('beforeend', `<p class="klein leise">Sources: ${st.q.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(', ')}</p>`);
  el.scrollTop = 0;
}
const platz = (an) => { if (kartenBereit) { map.setPadding({ top: 0, left: 0, right: 0, bottom: an && innerWidth > 760 ? $('#tour-steuer').offsetHeight + 20 : 0 }); map.resize(); } };
function buehne(st) {
  stopp(); folie(st); platz(true); S.site = 'S';
  if (st.ev && ERE[st.ev]) { waehleEreignis(st.ev); if (st.nah) zumOrt(SITES.S); }
  else if (S.ev || S.risk) { S.ev = S.t = S.shift = S.risk = null; neu(); zeichneEreignis(false); }
  history.replaceState(null, '', '#tour');
}
function satz() {
  const st = T.schritte[T.i], t = st.saetze[T.s];
  $$('#tour-folie .tour-liste > div, #tour-folie .tour-zahlen > div').forEach((d, i) => d.classList.toggle('an', st.markiere?.[T.s] === i));
  $('#tour-folie .an')?.scrollIntoView({ block: 'nearest' });
  const b = st.bei?.[T.s]; if (b?.play && ERE[S.ev]?.verlauf) { S.t = null; spiele(ERE[S.ev], b.play / tempo()); }
  // The hidden rest keeps its space, so the text does not jump and the punchline is not given away
  vortrag(t, (n) => { const p = teile(t); $('#tour-text').innerHTML = esc(p.slice(0, n).join(' ')) + (n < p.length ? ` <span class="spaeter" aria-hidden="true">${esc(p.slice(n).join(' '))}</span>` : ''); }, () => { if (T.s < st.saetze.length - 1) { T.s++; satz(); } else if (T.i < T.schritte.length - 1) zeigeSchritt(T.i + 1); else tourEnde(true); });
}
function zeigeSchritt(i) {
  T.i = Math.max(0, Math.min(T.schritte.length - 1, i)); T.s = 0; T.pause = false; const st = T.schritte[T.i];
  $('#tour-steuer').hidden = false; $('#tour-titel').textContent = st.titel; $('#tour-titel').hidden = !!st.folie; $('#tour-kapitel').textContent = `${st.kapitel}, ${T.i + 1} of ${T.schritte.length}`;
  $('#tour-beleg').textContent = st.beleg || ''; $('#tour-beleg').hidden = !st.beleg;
  pauseKnopf(); $('#tour-zurueck').disabled = !T.i; $('#tour-weiter').textContent = T.i === T.schritte.length - 1 ? 'Finish' : 'Next';
  $('#tour-balken').innerHTML = T.schritte.map((x, k) => `<button data-i="${k}" class="${k < T.i ? 'war' : k === T.i ? 'ist' : ''}" title="${esc(x.titel)}" aria-label="${esc(x.titel)}"${k === T.i ? ' aria-current="step"' : ''}></button>`).join('');
  buehne(st); satz();
}
// While paused, "Resume" is the gold button, otherwise the one that goes to the next step
function pauseKnopf() { $('#tour-pause').textContent = T.pause ? 'Resume' : 'Pause'; $('#tour-pause').classList.toggle('haupt', T.pause); $('#tour-weiter').classList.toggle('haupt', !T.pause); }
new ResizeObserver(() => document.body.style.setProperty('--tour-h', $('#tour-steuer').offsetHeight + 'px')).observe($('#tour-steuer'));
function tourPause() { T.pause = !T.pause; pauseKnopf(); if (T.pause) { T.marke++; clearTimeout(T.uhr); window.speechSynthesis?.cancel(); stopp(); } else satz(); }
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
  T.schritte = bildeSchritte(); T.an = true; T.stumm = T.geraet = false; T.marke++; window.speechSynthesis?.cancel(); ansicht('map'); document.body.classList.add('tour'); fenster(JETZT - 5 * JAHR, JETZT + 240 * 864e5);
  const kap = [...new Set(T.schritte.map((x) => x.kapitel))];
  $('#tour').hidden = false; $('#tour-steuer').hidden = true; const f = $('#tour-folie'); f.hidden = false;
  f.innerHTML = `<div><h2>The three-minute risk tour</h2><p class="einleitung">What can go wrong at a German school in Maryland, what already did, and what may come by the end of 2029. The jokes are ours. The facts have sources. This is a private project, not a publication of the school.</p>
   <button id="tour-los" class="gross haupt">Start the tour</button><p>Tap the button and the tour runs by itself. You can pause it or skip ahead at any time.</p>
   <div id="tour-wahl"></div><p id="tour-ton" role="status"></p><div class="reihe">${kap.slice(1).map((k) => `<button class="neben" data-kap="${esc(k)}">From “${esc(k)}”</button>`).join('')}<button class="neben" data-ende>Cancel</button></div><p class="klein">${KONTAKT}</p></div>`;
  wahl(); $('#tour-los').focus();
}
function setzeTempo(x) {
  merke.set('tempo', x); $$('[data-tempo]').forEach((s) => { s.value = x; });
  if ($('#tour-dauer')) $('#tour-dauer').textContent = dauerText();
  if (T.an && !$('#tour-steuer').hidden && !T.pause) satz(); // repeats the current sentence at the new speed
}
$('#tour-tempo').innerHTML = tempoHtml('tour-tempo2');
$('#b-tour').onclick = () => T.an ? tourEnde() : tourStart();
$('#tour-folie').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'tour-los') zeigeSchritt(0); else if (b.id === 'tour-probe') T.stumm = T.geraet = false, vortrag('Good morning. First period is at 8:10. This is a German school, so you are already | late.', () => {}, () => {}); else if (b.dataset.kap) zeigeSchritt(T.schritte.findIndex((x) => x.kapitel === b.dataset.kap)); else if ('ende' in b.dataset) tourEnde(); });
document.addEventListener('change', (e) => { if (e.target.id === 'tour-stimme') { T.stumm = T.geraet = false; merke.set('stimme', e.target.value); wahl(); $('#tour-stimme').focus(); } else if (e.target.dataset && 'tempo' in e.target.dataset) setzeTempo(e.target.value); });
$('#tour-steuer').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) zeigeSchritt(+b.dataset.i); else if (b.id === 'tour-zurueck') zeigeSchritt(T.i - 1); else if (b.id === 'tour-weiter') T.i === T.schritte.length - 1 ? tourEnde(true) : zeigeSchritt(T.i + 1); else if (b.id === 'tour-pause') tourPause(); else if (b.id === 'tour-ende') tourEnde(); });
$('nav').addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (T.an && b) { tourEnde(); ansicht(b.dataset.v); } }, true);
document.addEventListener('keydown', (e) => { if (!T.an || $('#tour-steuer').hidden || e.target.closest('input,select,textarea')) return; if (e.key === 'ArrowRight' && T.i < T.schritte.length - 1) zeigeSchritt(T.i + 1); else if (e.key === 'ArrowLeft') zeigeSchritt(T.i - 1); else if (e.key === 'Escape') tourEnde(); else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); tourPause(); } });
addEventListener('pagehide', () => window.speechSynthesis?.cancel());
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { if (T.an && $('#tour-wahl')) wahl(); };
