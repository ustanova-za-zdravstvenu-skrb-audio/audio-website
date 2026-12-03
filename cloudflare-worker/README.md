# EU-relay za kontakt obrazac (Cloudflare Worker + Brevo)

Zamjenjuje FormSubmit (SAD) rješenjem **unutar EU-a** → puna GDPR usklađenost:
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
U `src/layouts/Base.astro`, u handleru forme, zamijeni:
```js
var ENDPOINT = 'https://formsubmit.co/ajax/doktor@audio.hr';
```
s Worker URL-om:
```js
var ENDPOINT = 'https://audio-form.<ime>.workers.dev';
```
Handler već šalje `FormData` POST-om i očekuje `{ success: true }` — Worker vraća upravo to, pa ništa drugo ne treba mijenjati. Nakon toga:
- **u istoj datoteci dodaj Worker URL u `connect-src` unutar CSP-a** (konstanta `csp` na vrhu `Base.astro`) — inače preglednik blokira slanje,
- testiraj slanje s audio.hr,
- u `src/pages/pravila-privatnosti.astro` ažuriraj odjeljak „Primatelji": makni opis „u prijelazu", navedi **Cloudflare (Worker)** i **Brevo (Francuska)** kao izvršitelje obrade u EU + obnovi datum,
- obriši FormSubmit iz teksta.

## Napomene o privatnosti
- API ključ je **Worker Secret** — nikad u repou ni u kodu stranice.
- Podaci se obrađuju u EU (Worker na EU-rubu + Brevo FR). Zatraži DPA od Brevoa (nude ga) i arhiviraj.
- Worker prihvaća samo zahtjeve s `Origin: https://audio.hr`, ograničava učestalost po IP-u (5 / 10 min) i duljinu polja — da se skriptom ne može potrošiti Brevo kvota. Za tvrđe ograničenje: Cloudflare dashboard → Worker → Rate limiting pravilo.
- Zadržan honeypot (`_honey`); time-trap ostaje na klijentu.
