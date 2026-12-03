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
 */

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

    let form;
    try {
      form = await request.formData();
    } catch {
      return json({ success: false, error: 'bad-request' }, 400, cors);
    }

    // Honeypot: ako je skriveno polje popunjeno -> bot. Vrati "uspjeh" (ne odaj zamku).
    if (form.get('_honey')) return json({ success: true }, 200, cors);

    const ime = (form.get('ime') || '').toString().trim();
    const email = (form.get('email') || '').toString().trim();
    const vrsta = (form.get('vrsta') || '').toString().trim();
    const hzzo = (form.get('hzzo') || '').toString().trim();
    const poruka = (form.get('poruka') || '').toString().trim();

    if (!ime || !poruka) return json({ success: false, error: 'missing' }, 422, cors);
    if (ime.length > 200 || poruka.length > 5000) return json({ success: false, error: 'too-long' }, 422, cors);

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
