// Google Analytics für die öffentlichen Seiten. Die Mess-ID steht in Google Analytics unter Verwaltung, Datenstreams.
// Ist sie leer, passiert nichts: kein Hinweis, keine Verbindung zu Google.
const MESS_ID = 'G-7F5T2ZYSE0';

// Auf der Startseite gilt der Klick auf „Deutsch“ oder „English“ als Zustimmung, so steht es dort im Kleingedruckten.
// Wer eine GISW-Seite direkt öffnet, wird gefragt. Google wird erst nach der Zustimmung geladen. Übertragen wird die Adresse ohne den Teil hinter dem #.
// Nie in intern/ einbinden: Dort steht der Schlüssel in der Adresse.
(() => {
  if (!/^G-[A-Z0-9]{6,}$/.test(MESS_ID) || location.protocol !== 'https:' || /\/intern(\/|$)/.test(location.pathname)) return;
  const sprachen = [document.documentElement.lang === 'en' ? 'en' : 'de'], klick = 'klick' in (document.currentScript?.dataset || {});
  const T = {
    de: { text: 'Darf diese Seite mit Google Analytics zählen, wie sie genutzt wird? Google setzt dafür Cookies und verarbeitet Nutzungsdaten, auch in den USA. Die Zustimmung ist freiwillig und lässt sich unter „Kontakt“ jederzeit widerrufen. Verantwortlich: Manuel Blechschmidt.', ja: 'Erlauben', nein: 'Ablehnen', mehr: 'Datenschutz bei Google' },
    en: { text: 'May this site use Google Analytics to count how it is used? Google sets cookies for this and processes usage data, also in the U.S. Consent is voluntary, and you can withdraw it at any time under “Contact”. Responsible: Manuel Blechschmidt.', ja: 'Allow', nein: 'Decline', mehr: 'Privacy at Google' } };
  const lies = () => { try { return localStorage.getItem('statistik'); } catch { return null; } };
  const schreib = (v) => { try { v ? localStorage.setItem('statistik', v) : localStorage.removeItem('statistik'); } catch { /* ohne Speicher fragt die Seite wieder */ } };
  function lade() {
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('config', MESS_ID, { page_location: location.origin + location.pathname, cookie_expires: 0, allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + MESS_ID; document.head.append(s);
  }
  function frage() {
    if (document.getElementById('statistik-frage')) return;
    const d = document.createElement('div'); d.id = 'statistik-frage'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', sprachen.includes('de') ? 'Statistik' : 'Statistics');
    const css = document.createElement('style');
    css.textContent = '#statistik-frage{position:fixed;z-index:60;left:12px;right:12px;bottom:12px;max-width:720px;max-height:80vh;overflow:auto;margin:auto;padding:16px 18px;background:#22303d;color:#f4ead3;border:1px solid #e3cf9f;border-radius:8px;font:17px/1.45 "Barlow SC",system-ui,sans-serif}#statistik-frage p{margin:0 0 12px}#statistik-frage a{display:inline;padding:0;min-height:0;background:none;font:inherit;color:#e3cf9f;text-decoration:underline}#statistik-frage div{display:flex;flex-wrap:wrap;gap:8px}#statistik-frage button{flex:1 1 140px;min-height:56px;padding:10px 14px;font:600 19px "Barlow SC",system-ui,sans-serif;background:#e3cf9f;color:#141d27;border:0;border-radius:6px;cursor:pointer}';
    d.innerHTML = sprachen.map((s) => `<p lang="${s}">${T[s].text} <a href="https://policies.google.com/privacy?hl=${s}" target="_blank" rel="noopener noreferrer">${T[s].mehr}</a></p>`).join('')
      + `<div><button type="button" data-w="nein">${sprachen.map((s) => T[s].nein).join(' / ')}</button><button type="button" data-w="ja">${sprachen.map((s) => T[s].ja).join(' / ')}</button></div>`;
    d.prepend(css);
    d.addEventListener('click', (e) => { const w = e.target.dataset?.w; if (!w) return; schreib(w); d.remove(); if (w === 'ja') { lade(); document.querySelectorAll('[data-statistik]').forEach((b) => { b.hidden = false; }); } });
    document.body.append(d);
  }
  // Widerruf: Auswahl und Cookies löschen, Seite ohne Google neu laden
  document.querySelectorAll('[data-statistik]').forEach((b) => { b.hidden = lies() !== 'ja'; b.addEventListener('click', () => {
    schreib(null); const host = location.hostname.split('.');
    for (const c of document.cookie.split('; ').map((x) => x.split('=')[0]).filter((n) => n.startsWith('_ga'))) for (let i = 0; i <= host.length; i++) document.cookie = `${c}=; max-age=0; path=/` + (i < host.length ? `; domain=${host.slice(i).join('.')}` : '');
    location.reload();
  }); });
  document.querySelectorAll('[data-zustimmung]').forEach((a) => a.addEventListener('click', () => schreib('ja')));
  if (lies() === 'ja') lade(); else if (!klick && lies() !== 'nein') frage();
})();
