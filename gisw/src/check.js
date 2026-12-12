// Prints the estimates from the command line with the same code as the app:  node src/check.js [years]
const fs = require('fs'), path = require('path'); const dir = __dirname + path.sep, H = +process.argv[2] || 5;
const d = fs.readFileSync(dir + 'data/data.json', 'utf8');
global.document = { getElementById: () => ({ textContent: d }), querySelector: () => ({}), addEventListener() {}, querySelectorAll: () => [] }; global.localStorage = { getItem: () => null };
eval(fs.readFileSync(dir + 'core.js', 'utf8').replace("'use strict';", '').replace(/const (D|S|SITES|JETZT) =/g, 'globalThis.$1 =') + `
for (const r of D.risiken) { const e = schaetze(r, SITES.S, H), a = schnitt(r, e, H); console.log([r.id.padEnd(16), 'rate/yr ' + e.lam.toFixed(4), '1y ' + proz(schaetze(r, SITES.S, 1).p), H + 'y ' + proz(e.p), '[' + bereich(e) + ']', e.n == null ? '' : 'n=' + e.n + (e.alle ? '/' + e.alle : ''), e.T ? 'T=' + e.T.toFixed(1) : '', e.prior ? 'county ' + e.prior.toFixed(5) : '', a == null ? '' : 'avg ' + proz(a), stufe(r, e.lam)].join('  ')); }
console.log('At the school:', D.ereignisse.filter((e) => treffer(e, SITES.S) && !e.stadtweit).map((e) => e.id).join(' '));
`);
