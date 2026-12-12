// ---------- timeline ----------
const G = { a: ms(D.zeitraum[0]), b: JETZT + 240 * 864e5, MIN: ms(D.zeitraum[0]), MAX: JETZT + 300 * 864e5 };
const farbeVon = (e) => e.referenz || e.zukunft ? 'ref' : treffer(e, SITES[S.site]) ? 'S' : e.unklar ? 'U' : '0';
const FUELL = { S: 'var(--licht)', U: 'url(#unk)', 0: '#8c99a3', ref: 'none' };
const orteText = (e) => e.referenz ? 'Reference case elsewhere' : e.zukunft ? 'Announced for the future' : e.unklar ? `${proz(anteil(e))} of county customers; not known whether the school was affected` : !e.fl ? 'Location not known' : e.stadtweit ? 'Affected the whole county' : treffer(e, SITES[S.site]) ? `Area reached ${S.site === 'S' ? 'the school' : 'the selected place'}` : 'Elsewhere in the county';
function ticks(a, b, n) {
  const span = (b - a) / JAHR, out = [];
  const add = (d, t) => { if (d >= a && d <= b) out.push([+d, t]); };
  if (span > 1.6) { const st = [1, 2, 5, 10, 20].find((x) => span / x <= n) || 20; for (let y = Math.ceil(jahrVon(a) / st) * st; y <= jahrVon(b); y++) if (y % st === 0) add(ms(`${y}-01-01`), y); }
  else if (span > .2) { const mon = span * 12, st = [1, 2, 3, 6].find((x) => mon / x <= n) || 6; for (let i = jahrVon(a) * 12; i <= jahrVon(b) * 12 + 11; i++) if (i % st === 0) { const t = ms(`${Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, '0')}-01`); add(t, new Date(t).toLocaleDateString('en-US', { timeZone: TZ, month: 'short', year: 'numeric' })); } }
  else { const tage = span * 365.25, st = [1, 2, 4, 7, 14].find((x) => tage / x <= n) || 14; let t = ms(new Date(a - versatz(a) * -1).toISOString().slice(0, 10)); for (let i = 0; t <= b; i++) { if (i % st === 0) add(t, new Date(t).toLocaleDateString('en-US', { timeZone: TZ, day: 'numeric', month: 'short' })); t = ms(new Date(t + versatz(t) + 36 * STD).toISOString().slice(0, 10)); } }
  return out;
}
function zeichneGantt() {
  const box = $('#gantt'), W = box.clientWidth; if (!W) return;
  const klein = W < 620, LB = klein ? 96 : 168, X = (t) => LB + (t - G.a) / (G.b - G.a) * (W - LB - 12), Z = 13;
  const r = S.risk && D.risiken.find((q) => q.id === S.risk);
  let y = 24, svg = '';
  for (const sp of D.spuren) {
    const es = D.ereignisse.filter((e) => sp.arten.includes(e.art) && e.b >= G.a && e.a <= G.b).sort((p, q) => p.a - q.a);
    const enden = []; let teile = '';
    for (const e of es) {
      const x0 = Math.max(LB, X(e.a)), w = Math.max(5, Math.min(W - 12, X(e.b)) - x0);
      let z = enden.findIndex((q) => q + 2 <= x0); if (z < 0) { if (enden.length < 3) { z = enden.length; enden.push(0); } else z = enden.indexOf(Math.min(...enden)); } enden[z] = x0 + w;
      const c = farbeVon(e), an = e.id === S.ev, blass = r && !(r.kat || []).includes(e.art);
      teile += `<g class="bal" tabindex="0" role="button" data-e="${esc(e.id)}" opacity="${blass ? .18 : 1}" aria-label="${esc(e.titel)}, ${esc(datum(e.start))}" data-tip="${esc(`<b>${esc(e.titel)}</b><br>${esc(datum(e.start))}${e.std ? ', ' + dauer(e.std) : ''}<br>${orteText(e)}`)}">
        <rect x="${x0 - 4}" y="${y + z * Z}" width="${w + 8}" height="${Z}" fill="transparent"/>
        <rect class="f" x="${x0}" y="${y + 2 + z * Z}" width="${w}" height="${Z - 4}" rx="2" fill="${FUELL[c]}" ${c === 'ref' ? 'stroke="#8c99a3" stroke-width="1.5"' : ''}/>
        ${an ? `<rect x="${x0 - 3}" y="${y - 1 + z * Z}" width="${w + 6}" height="${Z + 2}" rx="4" fill="none" stroke="var(--text)" stroke-width="2"/>` : ''}</g>`;
    }
    const h = Math.max(1, enden.length) * Z + 5;
    svg += `<line x1="0" x2="${W}" y1="${y + h - 1}" y2="${y + h - 1}" stroke="var(--linie)" opacity=".6"/><text x="14" y="${y + 12}" font-size="14" style="fill:var(--text)">${esc(klein ? sp.kurz || sp.name : sp.name)}</text>${teile}`;
    y += h;
  }
  const tk = ticks(G.a, G.b, Math.max(3, Math.floor((W - LB) / 95)));
  const jetzt = X(JETZT);
  box.innerHTML = `<svg width="${W}" height="${y + 4}" role="group" aria-label="Timeline of incidents"><defs><pattern id="unk" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#8c99a3"/><rect width="3" height="6" fill="var(--licht)"/></pattern></defs>
    ${tk.map(([t, l]) => `<line x1="${X(t)}" x2="${X(t)}" y1="20" y2="${y}" stroke="var(--linie)" opacity=".7"/><text x="${X(t)}" y="14" font-size="13" text-anchor="${X(t) > W - 40 ? 'end' : 'middle'}">${l}</text>`).join('')}
    ${jetzt > LB && jetzt < W ? `<line x1="${jetzt}" x2="${jetzt}" y1="18" y2="${y}" stroke="var(--licht)"/>` : ''}
    ${S.t != null && X(S.t) > LB && X(S.t) < W ? `<line x1="${X(S.t)}" x2="${X(S.t)}" y1="18" y2="${y}" stroke="var(--text)" stroke-width="2"/>` : ''}${svg}</svg>`;
}
function fenster(a, b) {
  const min = 2 * 864e5; let w = Math.max(min, b - a); w = Math.min(w, G.MAX - G.MIN);
  a = Math.max(G.MIN, Math.min(G.MAX - w, a)); G.a = a; G.b = a + w; zeichneGantt();
}
function starteGantt() {
  const box = $('#gantt'); let zieh = null;
  box.addEventListener('wheel', (e) => { if (!(e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaY) >= Math.abs(e.deltaX))) return; if (e.shiftKey) return; e.preventDefault(); const W = box.clientWidth, LB = W < 620 ? 96 : 168, q = Math.max(0, Math.min(1, (e.clientX - box.getBoundingClientRect().left - LB) / (W - LB - 12))), m = G.a + q * (G.b - G.a), f = Math.exp(e.deltaY * .0015); fenster(m - (m - G.a) * f, m - (m - G.a) * f + (G.b - G.a) * f); }, { passive: false });
  box.addEventListener('pointerdown', (e) => { zieh = { x: e.clientX, a: G.a, b: G.b, weit: false }; });
  addEventListener('pointermove', (e) => { if (!zieh) return; const d = e.clientX - zieh.x; if (Math.abs(d) > 4) { zieh.weit = true; box.classList.add('zieht'); } if (zieh.weit) { const s = d / (box.clientWidth - 180) * (zieh.b - zieh.a); fenster(zieh.a - s, zieh.b - s); } });
  addEventListener('pointerup', () => { if (zieh?.weit) { box.dataset.eben = '1'; setTimeout(() => delete box.dataset.eben, 50); } zieh = null; box.classList.remove('zieht'); });
  box.addEventListener('click', (e) => { const g = e.target.closest('[data-e]'); if (g && !box.dataset.eben) waehleEreignis(g.dataset.e); });
  box.addEventListener('keydown', (e) => { const g = e.target.closest('[data-e]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); waehleEreignis(g.dataset.e); } });
  const kn = [['All years', () => fenster(G.MIN, JETZT + 240 * 864e5)], ['10 years', () => fenster(JETZT - 10 * JAHR, JETZT + 240 * 864e5)], ['Since 2025', () => fenster(ms('2025-01-01'), JETZT + 240 * 864e5)]];
  $('#zeitknoepfe').innerHTML = kn.map((k, i) => `<button data-i="${i}">${k[0]}</button>`).join('') + '<button data-z=".5" aria-label="Zoom in">+</button><button data-z="2" aria-label="Zoom out">−</button>';
  $('#zeitknoepfe').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) kn[b.dataset.i][1](); else { const m = (G.a + G.b) / 2, w = (G.b - G.a) * b.dataset.z / 2; fenster(m - w, m + w); } };
  $('#zeitlegende').innerHTML = `<span><i style="background:var(--licht)"></i>reached the school area</span><span><i style="background:repeating-linear-gradient(45deg,var(--licht) 0 3px,#8c99a3 3px 6px)"></i>county outage, school unknown</span><span><i style="background:#8c99a3"></i>elsewhere</span><span><i style="border:1.5px solid #8c99a3"></i>reference or announced</span>`;
  new ResizeObserver(() => { zeichneGantt(); map?.resize(); }).observe(box);
}
