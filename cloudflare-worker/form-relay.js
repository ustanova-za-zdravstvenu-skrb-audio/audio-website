/**
 * AUDIO — EU relay za kontakt obrazac (Cloudflare Worker).
 *
 * Zamjenjuje FormSubmit (SAD) rješenjem unutar EU-a:
 * preglednik -> ovaj Worker (izvršava se na EU-rubu za EU posjetitelje)
 * -> Brevo API (Francuska) -> e-pošta doktor@audio.hr.
 *
 * Tajne (postavljaju se kao Worker Secrets, NIKAD u kodu/repou):
 *   BREVO_API_KEY   — API ključ iz Brevo računa
 *   SENDER_EMAIL    — verificirani pošiljatelj u Brevu (npr. forma@audio.hr)
 *   TO_EMAIL        — odredište (doktor@audio.hr)
 * Varijabla (obična, smije u kod/dashboard):
 *   ALLOW_ORIGIN    — https://audio.hr
 *
 * Zaštita od zlouporabe (da netko skriptom ne potroši dnevnu Brevo kvotu i tiho ugasi obrazac):
 *   - prihvaća se samo zahtjev s Origin = ALLOW_ORIGIN (preglednik s audio.hr)
 *   - ograničenje učestalosti po IP adresi (best-effort, u memoriji Workera)
 *   - ograničenja duljine svih polja + provjera oblika e-mail adrese
 */

// Best-effort rate limit: najviše LIMIT slanja po IP-u u WINDOW_MS (memorija jednog isolata).
const LIMIT = 5;
const WINDOW_MS = 10 * 60 * 1000;
const hits = new Map();
function tooMany(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear(); // ne dopusti neograničen rast
  return list.length > LIMIT;
}
const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;
const oneLine = (s) => s.replace(/[\r\n\t]+/g, ' ');

export default {
  async fetch(request, env) {
    const origin = env.ALLOW_ORIGIN || 'https://audio.hr';
    const cors = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Accept',
    };

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') {
      return json({ success: false, error: 'method' }, 405, cors);
    }

    // Samo zahtjevi iz preglednika s naše stranice (skripte/botovi bez ispravnog Origina -> odbij).
    if (request.headers.get('Origin') !== origin) {
      return json({ success: false, error: 'origin' }, 403, cors);
    }
    const len = Number(request.headers.get('Content-Length') || 0);
    if (len > 20000) return json({ success: false, error: 'too-long' }, 413, cors);
    if (tooMany(request.headers.get('CF-Connecting-IP') || 'unknown')) {
      return json({ success: false, error: 'rate' }, 429, cors);
    }

    let form;
    try {
      form = await request.formData();
    } catch {
      return json({ success: false, error: 'bad-request' }, 400, cors);
    }

    // Honeypot: ako je skriveno polje popunjeno -> bot. Vrati "uspjeh" (ne odaj zamku).
    if (form.get('_honey')) return json({ success: true }, 200, cors);

    const ime = oneLine((form.get('ime') || '').toString().trim());
    const email = (form.get('email') || '').toString().trim();
    const vrsta = oneLine((form.get('vrsta') || '').toString().trim()).slice(0, 100);
    const hzzo = oneLine((form.get('hzzo') || '').toString().trim()).slice(0, 10);
    const poruka = (form.get('poruka') || '').toString().trim();

    if (!ime || !poruka) return json({ success: false, error: 'missing' }, 422, cors);
    if (ime.length > 200 || poruka.length > 5000) return json({ success: false, error: 'too-long' }, 422, cors);
    if (email && (email.length > 254 || !EMAIL_RE.test(email))) return json({ success: false, error: 'email' }, 422, cors);

    const esc = (s) => s.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
    const rows = [
      ['Ime i prezime', ime],
      ['E-mail', email || '(nije ostavljen)'],
      ['Vrsta upita', vrsta || '-'],
      ['HZZO usluga', hzzo || '-'],
      ['Poruka', poruka],
    ].map(([k, v]) => `<tr><td style="padding:4px 10px;font-weight:600;vertical-align:top">${esc(k)}</td><td style="padding:4px 10px;white-space:pre-wrap">${esc(v)}</td></tr>`).join('');

    const payload = {
      sender: { name: 'Web obrazac audio.hr', email: env.SENDER_EMAIL },
      to: [{ email: env.TO_EMAIL || 'doktor@audio.hr' }],
      replyTo: email ? { email, name: ime } : undefined,
      subject: 'Upit s web stranice — ' + (vrsta || 'Generalni upit'),
      htmlContent: `<p>Novi upit s web stranice audio.hr:</p><table style="border-collapse:collapse">${rows}</table>`,
    };

    try {
      const r = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!r.ok) return json({ success: false, error: 'mail-failed' }, 502, cors);
      return json({ success: true }, 200, cors);
    } catch {
      return json({ success: false, error: 'relay-down' }, 502, cors);
    }
  },
};

function json(obj, status, cors) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json', ...cors },
  });
}
