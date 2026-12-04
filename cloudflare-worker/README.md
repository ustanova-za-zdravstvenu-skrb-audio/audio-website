# EU-relay za kontakt obrazac (Cloudflare Worker + Brevo)

Zamjenjuje FormSubmit (servis izvan EU-a, bez ugovora o obradi) rješenjem **unutar EU-a** → puna GDPR usklađenost:
preglednik → Worker (EU-rub) → **Brevo** (Francuska) → e-pošta `doktor@audio.hr`.
**Ne traži prebacivanje DNS-a na Cloudflare** — Worker radi na `*.workers.dev` URL-u.

## Što treba otvoriti (besplatno)
1. **Cloudflare** račun → Workers & Pages.
2. **Brevo** račun (brevo.com, Francuska) → Settings → SMTP & API → **Create API key**.
   - U Brevu verificiraj pošiljatelja (Senders): npr. `forma@audio.hr` (ili privremeno vlastiti mail).

## Postavljanje (dashboard, bez CLI-ja)
1. Cloudflare → **Create Worker** → zalijepi sadržaj `form-relay.js` → Deploy.
2. Worker → **Settings → Variables**:
   - **Secrets** (Encrypt): `BREVO_API_KEY`, `SENDER_EMAIL` (verificirani pošiljatelj), `TO_EMAIL` = `doktor@audio.hr`
   - **Variable** (plain): `ALLOW_ORIGIN` = `https://audio.hr`
3. Kopiraj Worker URL (npr. `https://audio-form.<ime>.workers.dev`).

## Spajanje sa stranicom
Točni koraci, gotov tekst za pravila privatnosti, test i povratak: **[`CUTOVER.md`](CUTOVER.md)**.
Ukratko: u `src/layouts/Base.astro` zamijeniti vrijednost `FORM_ENDPOINT` adresom Workera — skripta obrasca i sigurnosna politika čitaju tu vrijednost.

## Napomene o privatnosti
- API ključ je **Worker Secret** — nikad u repou ni u kodu stranice.
- Podaci se obrađuju u EU (Worker na EU-rubu + Brevo FR). Zatraži DPA od Brevoa (nude ga) i arhiviraj.
- Worker prihvaća samo zahtjeve s `Origin: https://audio.hr`, ograničava učestalost po IP-u (5 / 10 min) i duljinu polja — da se skriptom ne može potrošiti Brevo kvota. Za tvrđe ograničenje: Cloudflare dashboard → Worker → Rate limiting pravilo.
- Zadržan honeypot (`_honey`); time-trap ostaje na klijentu.
