// Provjera logike posrednika bez Cloudflare računa: node cloudflare-worker/test.mjs
// Slanje e-pošte, Turnstile i Brevo su ovdje zamijenjeni lažnim odgovorima — ništa ne izlazi na mrežu.
import worker from './form-relay.js';
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => { cond ? pass++ : fail++; console.log((cond ? 'OK   ' : 'FAIL ') + name + (cond ? '' : ' ' + extra)); };

const realFetch = globalThis.fetch;
let turnstileAnswer = true, brevoStatus = 201, calls = [];
globalThis.fetch = async (url, init) => {
  calls.push({ url: String(url), init });
  if (String(url).includes('turnstile')) return new Response(JSON.stringify({ success: turnstileAnswer }), { status: 200 });
  if (String(url).includes('brevo')) return new Response('{}', { status: brevoStatus });
  throw new Error('unexpected fetch ' + url);
};

function req({ origin = 'https://audio.hr', method = 'POST', fields = {}, ip = '1.2.3.4' } = {}) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  const headers = { 'CF-Connecting-IP': ip };
  if (origin) headers.Origin = origin;
  return new Request('https://audio-form.example.workers.dev/', { method, headers, body: method === 'POST' ? fd : undefined });
}
const good = { ime: 'Ana Anić', email: 'ana@example.com', vrsta: 'Generalni upit', hzzo: 'Da', poruka: 'Dobar dan,\nzanima me termin. <b>x</b>' };
const sent = [];
const cfEnv = (extra = {}) => ({ ALLOW_ORIGIN: 'https://audio.hr', FROM_EMAIL: 'obrazac@audio.hr', TO_EMAIL: 'doktor@audio.hr', EMAIL: { send: async (m) => { sent.push(m); return { messageId: 'x' }; } }, ...extra });
const body = async (r) => JSON.parse(await r.text());
let n = 0; const nip = () => '10.0.0.' + (++n);

let r = await worker.fetch(req({ method: 'OPTIONS' }), cfEnv());
ok('OPTIONS 204 + CORS', r.status === 204 && r.headers.get('Access-Control-Allow-Origin') === 'https://audio.hr');
r = await worker.fetch(req({ method: 'GET' }), cfEnv()); ok('GET 405', r.status === 405);
r = await worker.fetch(req({ origin: 'https://evil.example', fields: good, ip: nip() }), cfEnv()); ok('tuđi Origin 403', r.status === 403 && sent.length === 0);
r = await worker.fetch(req({ origin: '', fields: good, ip: nip() }), cfEnv()); ok('bez Origina 403', r.status === 403);

r = await worker.fetch(req({ fields: good, ip: nip() }), cfEnv());
let b = await body(r);
ok('ispravan upit 200 success', r.status === 200 && b.success === true && sent.length === 1, JSON.stringify(b));
const m = sent[0];
ok('to/from', m.to === 'doktor@audio.hr' && m.from === 'obrazac@audio.hr');
ok('replyTo = posjetitelj', m.replyTo === 'ana@example.com');
ok('naslov bez imena', m.subject === 'Upit s web stranice — Generalni upit' && !m.subject.includes('Ana'));
ok('HTML je escapiran', m.html.includes('&lt;b&gt;x&lt;/b&gt;') && !m.html.includes('<b>x</b>'));
ok('text sadrži poruku', m.text.includes('zanima me termin') && m.text.includes('HZZO usluga: Da'));

r = await worker.fetch(req({ fields: { ...good, email: '' }, ip: nip() }), cfEnv());
ok('bez e-maila prolazi, bez replyTo', r.status === 200 && !('replyTo' in sent[sent.length - 1]));
let before = sent.length;
r = await worker.fetch(req({ fields: { ...good, _honey: 'bot' }, ip: nip() }), cfEnv());
ok('honeypot: lažni uspjeh, ništa poslano', r.status === 200 && sent.length === before);
r = await worker.fetch(req({ fields: { ...good, email: 'nije-mail' }, ip: nip() }), cfEnv()); ok('loš e-mail 422', r.status === 422);
r = await worker.fetch(req({ fields: { ...good, poruka: '' }, ip: nip() }), cfEnv()); ok('prazna poruka 422', r.status === 422);
r = await worker.fetch(req({ fields: { ...good, poruka: 'x'.repeat(5001) }, ip: nip() }), cfEnv()); ok('preduga poruka 422', r.status === 422);
r = await worker.fetch(req({ fields: { ...good, ime: 'A\r\nBcc: x@y.z' }, ip: nip() }), cfEnv());
ok('novi red u imenu se uklanja', r.status === 200 && !/[\r\n]/.test(sent[sent.length - 1].text.split('\n')[2]));

// Turnstile
before = sent.length; calls = [];
r = await worker.fetch(req({ fields: good, ip: nip() }), cfEnv({ TURNSTILE_SECRET: 's' }));
ok('Turnstile uključen, bez tokena 403', r.status === 403 && (await body(r)).error === 'captcha' && sent.length === before && calls.length === 0);
turnstileAnswer = false;
r = await worker.fetch(req({ fields: { ...good, 'cf-turnstile-response': 'tok' }, ip: nip() }), cfEnv({ TURNSTILE_SECRET: 's' }));
ok('Turnstile odbijen 403', r.status === 403 && sent.length === before);
turnstileAnswer = true; calls = [];
r = await worker.fetch(req({ fields: { ...good, 'cf-turnstile-response': 'tok' }, ip: nip() }), cfEnv({ TURNSTILE_SECRET: 's' }));
ok('Turnstile prihvaćen 200', r.status === 200 && sent.length === before + 1 && calls[0].url.includes('siteverify') && calls[0].init.body.get('response') === 'tok' && calls[0].init.body.get('secret') === 's');

// Greška slanja
r = await worker.fetch(req({ fields: good, ip: nip() }), cfEnv({ EMAIL: { send: async () => { throw new Error('E_RECIPIENT_PLAN_RESTRICTED'); } } }));
ok('greška slanja 502', r.status === 502 && (await body(r)).success === false);

// Brevo rezerva
calls = [];
r = await worker.fetch(req({ fields: good, ip: nip() }), { ALLOW_ORIGIN: 'https://audio.hr', FROM_EMAIL: 'obrazac@audio.hr', TO_EMAIL: 'doktor@audio.hr', BREVO_API_KEY: 'k' });
const bp = calls[0] && JSON.parse(calls[0].init.body);
ok('Brevo rezerva 200', r.status === 200 && calls[0].url.includes('api.brevo.com') && bp.to[0].email === 'doktor@audio.hr' && bp.sender.email === 'obrazac@audio.hr' && bp.replyTo.email === 'ana@example.com' && calls[0].init.headers['api-key'] === 'k');
brevoStatus = 401;
r = await worker.fetch(req({ fields: good, ip: nip() }), { ALLOW_ORIGIN: 'https://audio.hr', FROM_EMAIL: 'o@audio.hr', BREVO_API_KEY: 'k' });
ok('Brevo greška 502', r.status === 502);
r = await worker.fetch(req({ fields: good, ip: nip() }), { ALLOW_ORIGIN: 'https://audio.hr', FROM_EMAIL: 'o@audio.hr' });
ok('bez ijednog puta slanja 500', r.status === 500);
r = await worker.fetch(req({ fields: good, ip: nip() }), cfEnv({ FROM_EMAIL: undefined }));
ok('bez pošiljatelja 500', r.status === 500);

// Ograničenje učestalosti
let last;
for (let i = 0; i < 7; i++) last = await worker.fetch(req({ fields: good, ip: '9.9.9.9' }), cfEnv());
ok('ograničenje učestalosti 429 nakon 5', last.status === 429);

globalThis.fetch = realFetch;
console.log(`\n${pass} prošlo, ${fail} palo`);
process.exit(fail ? 1 : 0);
