/**
 * AUDIO — posrednik za kontakt obrazac (Cloudflare Worker).
 *
 * Zamjenjuje FormSubmit:
 *   preglednik -> ovaj Worker -> e-pošta ustanove.
 *
 * Slanje e-pošte, redom kojim se provjerava:
 *   1. Cloudflare Email Sending (vezivanje `EMAIL`) — preporučeno. Bez dodatnog pružatelja i bez
 *      API ključa. Na besplatnom planu šalje samo na potvrđene adrese, što je ovdje dovoljno.
 *      Uvjet: DNS domene je na Cloudflareu i domena je uključena u Email Service.
 *   2. Brevo API (tajna `BREVO_API_KEY`) — rezerva; radi i dok DNS još nije na Cloudflareu.
 *
 * Postavke (Worker → Settings → Variables and Secrets / Bindings; NIKAD u kodu ni u repou):
 *   EMAIL             vezivanje „Send Email" (put 1)
 *   FROM_EMAIL        pošiljatelj na vlastitoj domeni, npr. obrazac@audio.hr
 *   TO_EMAIL          odredište (potvrđena adresa), npr. doktor@audio.hr
 *   ALLOW_ORIGIN      https://audio.hr
 *   TURNSTILE_SECRET  tajna; ako je postavljena, svaki upit mora proći Turnstile provjeru
 *   BREVO_API_KEY     tajna; samo za put 2
 *
 * Zaštita od zlouporabe:
 *   - prihvaća se samo zahtjev s Origin = ALLOW_ORIGIN
 *   - Turnstile (ako je uključen): provjera da je obrazac poslao čovjek
 *   - skriveno polje (_honey), ograničenje učestalosti po IP adresi
 *   - ograničenja duljine svih polja i provjera oblika e-mail adrese
 *
 * Poruka se u Workeru ne sprema i ne zapisuje u dnevnik.
 */

// Ograničenje učestalosti: najviše LIMIT slanja po IP-u u WINDOW_MS (u memoriji jedne instance).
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
const esc = (s) => s.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
const field = (form, name) => (form.get(name) || '').toString().trim();

async function turnstileOk(secret, token, ip) {
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set('remoteip', ip);
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const data = await r.json();
    return data && data.success === true;
  } catch {
    return false;
  }
}

async function sendViaCloudflare(env, msg) {
  const out = {
    to: msg.to,
    from: msg.from,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  };
  if (msg.replyTo) out.replyTo = msg.replyTo;
  await env.EMAIL.send(out); // baca iznimku ako slanje ne uspije
}

async function sendViaBrevo(env, msg) {
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Web obrazac audio.hr', email: msg.from },
      to: [{ email: msg.to }],
      replyTo: msg.replyTo ? { email: msg.replyTo } : undefined,
      subject: msg.subject,
      htmlContent: msg.html,
      textContent: msg.text,
    }),
  });
  if (!r.ok) throw new Error('brevo ' + r.status);
}

export default {
  async fetch(request, env) {
    const origin = env.ALLOW_ORIGIN || 'https://audio.hr';
    const cors = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Accept',
      Vary: 'Origin',
    };

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return json({ success: false, error: 'method' }, 405, cors);

    // Samo zahtjevi iz preglednika s naše stranice.
    if (request.headers.get('Origin') !== origin) return json({ success: false, error: 'origin' }, 403, cors);

    const len = Number(request.headers.get('Content-Length') || 0);
    if (len > 20000) return json({ success: false, error: 'too-long' }, 413, cors);

    const ip = request.headers.get('CF-Connecting-IP') || '';
    if (tooMany(ip || 'unknown')) return json({ success: false, error: 'rate' }, 429, cors);

    let form;
    try {
      form = await request.formData();
    } catch {
      return json({ success: false, error: 'bad-request' }, 400, cors);
    }

    // Skriveno polje popunjeno -> robot. Vrati „uspjeh" da se zamka ne otkrije.
    if (form.get('_honey')) return json({ success: true }, 200, cors);

    if (env.TURNSTILE_SECRET) {
      const ok = await turnstileOk(env.TURNSTILE_SECRET, field(form, 'cf-turnstile-response'), ip);
      if (!ok) return json({ success: false, error: 'captcha' }, 403, cors);
    }

    const ime = oneLine(field(form, 'ime'));
    const email = field(form, 'email');
    const vrsta = oneLine(field(form, 'vrsta')).slice(0, 100);
    const hzzo = oneLine(field(form, 'hzzo')).slice(0, 10);
    const poruka = field(form, 'poruka');

    if (!ime || !poruka) return json({ success: false, error: 'missing' }, 422, cors);
    if (ime.length > 200 || poruka.length > 5000) return json({ success: false, error: 'too-long' }, 422, cors);
    if (email && (email.length > 254 || !EMAIL_RE.test(email))) return json({ success: false, error: 'email' }, 422, cors);

    const pairs = [
      ['Ime i prezime', ime],
      ['E-mail', email || '(nije ostavljen)'],
      ['Vrsta upita', vrsta || '-'],
      ['HZZO usluga', hzzo || '-'],
      ['Poruka', poruka],
    ];
    const rows = pairs
      .map(([k, v]) => `<tr><td style="padding:4px 10px;font-weight:600;vertical-align:top">${esc(k)}</td><td style="padding:4px 10px;white-space:pre-wrap">${esc(v)}</td></tr>`)
      .join('');

    const msg = {
      from: env.FROM_EMAIL || env.SENDER_EMAIL,
      to: env.TO_EMAIL || 'doktor@audio.hr',
      replyTo: email || undefined,
      // U naslovu namjerno nema imena ni sadržaja poruke — naslov ostaje u zapisima isporuke.
      subject: 'Upit s web stranice — ' + (vrsta || 'Generalni upit'),
      html: `<p>Novi upit s web stranice audio.hr:</p><table style="border-collapse:collapse">${rows}</table>`,
      text: 'Novi upit s web stranice audio.hr\n\n' + pairs.map(([k, v]) => `${k}: ${v}`).join('\n'),
    };

    if (!msg.from) return json({ success: false, error: 'config' }, 500, cors);

    try {
      if (env.EMAIL && typeof env.EMAIL.send === 'function') await sendViaCloudflare(env, msg);
      else if (env.BREVO_API_KEY) await sendViaBrevo(env, msg);
      else return json({ success: false, error: 'config' }, 500, cors);
      return json({ success: true }, 200, cors);
    } catch {
      // Namjerno bez zapisivanja pogreške sa sadržajem poruke.
      return json({ success: false, error: 'mail-failed' }, 502, cors);
    }
  },
};

function json(obj, status, cors) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json', ...cors },
  });
}
