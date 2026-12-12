#!/usr/bin/env node
// Ver- und entschlüsselt die geschützte Ansicht mit AES-256-GCM. Braucht nur Node.js ab Version 20.
//
//   node scripts/tresor.mjs zu                 privat/intern/ → intern/daten.js
//   node scripts/tresor.mjs auf <Schlüssel>    intern/daten.js → privat/intern/ (auch der ganze Link ist erlaubt)
//   node scripts/tresor.mjs link <Basis-URL>   Link mit Schlüssel ausgeben
//
// Der Schlüssel liegt in privat/schluessel.txt. Der Ordner privat/ ist in .gitignore eingetragen.
import { readFile, writeFile, mkdir, access, chmod } from 'node:fs/promises';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { gzipSync, gunzipSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const KLAR = path.join(ROOT, 'privat', 'intern'), KEY = path.join(ROOT, 'privat', 'schluessel.txt'), GEHEIM = path.join(ROOT, 'intern', 'daten.js');
// Nur diese Dateien kommen in den Tresor. Eine .env mit Zugangsdaten gehört nicht hinein.
const DATEIEN = ['index.html', 'README.md', '.env.example', 'data/assets.local.js', 'scripts/sync-assets.mjs', 'scripts/tour.sh'];
const gibtEs = (p) => access(p).then(() => true, () => false);
const [, , befehl, wert] = process.argv;

async function schluessel(neu) {
  if (await gibtEs(KEY)) {
    const k = (await readFile(KEY, 'utf8')).trim();
    if (!/^[\w-]{43}$/.test(k)) throw new Error('privat/schluessel.txt enthält keinen gültigen Schlüssel (43 Zeichen).');
    return k;
  }
  if (!neu) throw new Error('privat/schluessel.txt fehlt.');
  // Fehlt nur die Schlüsseldatei, würde ein neuer Schlüssel alle verschickten Links ungültig machen.
  if (await gibtEs(GEHEIM) && wert !== '--neuer-schluessel') throw new Error('privat/schluessel.txt fehlt, aber intern/daten.js gibt es schon. Schlüssel aus dem Link in die Datei schreiben oder mit „zu --neuer-schluessel“ einen neuen erzeugen.');
  const k = randomBytes(32).toString('base64url');
  await mkdir(path.dirname(KEY), { recursive: true, mode: 0o700 });
  await writeFile(KEY, k + '\n', { mode: 0o600 });
  console.log('Neuer Schlüssel in privat/schluessel.txt');
  return k;
}

if (befehl === 'zu') {
  const inhalt = {};
  for (const d of DATEIEN) if (await gibtEs(path.join(KLAR, d))) inhalt[d] = await readFile(path.join(KLAR, d), 'utf8');
  if (!inhalt['index.html']?.includes('<script src="data/assets.local.js"></script>')) throw new Error('privat/intern/index.html fehlt oder lädt data/assets.local.js nicht.');
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', Buffer.from(await schluessel(true), 'base64url'), iv);
  const daten = Buffer.concat([c.update(gzipSync(JSON.stringify(inhalt), { level: 9 })), c.final(), c.getAuthTag()]);
  await writeFile(GEHEIM, `window.TRESOR = ${JSON.stringify({ verfahren: 'AES-256-GCM, gzip', iv: iv.toString('base64'), daten: daten.toString('base64') })};\n`);
  console.log(`${Object.keys(inhalt).length} Dateien verschlüsselt, intern/daten.js hat ${Math.round(daten.length * 4 / 3 / 1024)} KB`);
} else if (befehl === 'auf') {
  const k = /(?:^|#)([\w-]{43})(?:\/|$)/.exec(wert || '')?.[1]; if (!k) throw new Error('Aufruf: node scripts/tresor.mjs auf <Schlüssel oder Link>');
  const t = JSON.parse((await readFile(GEHEIM, 'utf8')).replace(/^[^{]*/, '').replace(/;\s*$/, '')), b = Buffer.from(t.daten, 'base64');
  const d = createDecipheriv('aes-256-gcm', Buffer.from(k, 'base64url'), Buffer.from(t.iv, 'base64')); d.setAuthTag(b.subarray(-16));
  let inhalt; try { inhalt = JSON.parse(gunzipSync(Buffer.concat([d.update(b.subarray(0, -16)), d.final()])).toString('utf8')); } catch { throw new Error('Der Schlüssel passt nicht zu intern/daten.js.'); }
  const da = []; for (const n of DATEIEN) if (n in inhalt && await gibtEs(path.join(KLAR, n)) && await readFile(path.join(KLAR, n), 'utf8') !== inhalt[n]) da.push(n);
  if (da.length) throw new Error(`Diese Dateien in privat/intern/ sind anders als im Tresor und werden nicht überschrieben: ${da.join(', ')}`);
  for (const n of DATEIEN) if (n in inhalt) {
    const z = path.join(KLAR, n); await mkdir(path.dirname(z), { recursive: true, mode: 0o700 }); await writeFile(z, inhalt[n], { mode: 0o600 });
    if (n.endsWith('.sh')) await chmod(z, 0o700);
  }
  if (!await gibtEs(KEY)) await writeFile(KEY, k + '\n', { mode: 0o600 });
  console.log('Entschlüsselt nach privat/intern/');
} else if (befehl === 'link') {
  if (!/^https?:\/\//.test(wert || '')) throw new Error('Aufruf: node scripts/tresor.mjs link https://<name>.github.io/<repository>');
  console.log(`${wert.replace(/\/+$/, '')}/intern/#${await schluessel(false)}`);
} else console.log('Aufruf: node scripts/tresor.mjs zu | auf <Schlüssel oder Link> | link <Basis-URL>');
