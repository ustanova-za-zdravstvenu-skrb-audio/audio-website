# Prelazak kontakt obrasca na vlastiti posrednik — kontrolna lista

Dok se ovo ne napravi, obrazac radi preko FormSubmita i ništa se ne mijenja.
Pozadina i postavke: [`README.md`](README.md).

Trajanje: oko 30 minuta. Prva tri dijela rade se u Cloudflare sučelju (vlasnik računa), četvrti i peti u kodu.

## 0. Preduvjeti

- [ ] Cloudflare račun ustanove postoji
- [ ] DNS domene `audio.hr` je na Cloudflareu i stranica radi (dio B poziva s ustanovom)
- [ ] Pošta `@audio.hr` radi nakon selidbe DNS-a (poslati i primiti probnu poruku)
- [ ] Ustanova zna da će na `doktor@audio.hr` stići potvrdna poruka od Cloudflarea i jedna probna poruka s obrasca

## 1. Slanje e-pošte (Cloudflare → Compute → Email Service)

- [ ] **Email Sending → Onboard domain** → odabrati `audio.hr`. **Ne** uključivati *Email Routing* — on traži MX zapise domene i ugasio bi poštu na Bluehostu.
- [ ] Prije potvrde pročitati popis zapisa koje će dodati. Smiju biti samo na `cf-bounce.audio.hr` i `cf-bounce._domainkey.audio.hr`. Ako nudi zapis na samoj domeni (`@`) ili izmjenu `_dmarc` — stati i provjeriti.
- [ ] **Destination Addresses → Add** → `doktor@audio.hr` → netko u ustanovi otvara poruku i klikne **Verify email address**
- [ ] U postavkama domene **isključiti Email preview** (inače se sadržaj poruka čuva oko 7 dana)

## 2. Provjera „jeste li čovjek" (Cloudflare → Turnstile)

- [ ] **Add widget**: ime `audio.hr obrazac`, domena `audio.hr`, način **Managed**
- [ ] Zapisati **Site Key** (javan, ide u kod) i **Secret Key** (tajna, ide samo u Worker)

## 3. Worker (Cloudflare → Workers & Pages)

- [ ] **Create → Worker**, ime `audio-form` → zalijepiti cijeli `form-relay.js` → Deploy
- [ ] **Settings → Bindings → Add → Send Email**, ime varijable `EMAIL`
- [ ] **Settings → Variables and Secrets**: `ALLOW_ORIGIN`, `FROM_EMAIL`, `TO_EMAIL` (vrijednosti u `README.md`) i tajna `TURNSTILE_SECRET`
- [ ] **Settings → Observability**: Workers Logs isključen
- [ ] Zapisati adresu Workera (`https://audio-form.<ime>.workers.dev`)
- [ ] Brza provjera da je živ: otvoriti adresu u pregledniku → odgovor `{"success":false,"error":"method"}` je ispravan

## 4. Izmjene u kodu stranice

**a) `src/layouts/Base.astro`** — dva retka na vrhu:

```js
const FORM_ENDPOINT = 'https://audio-form.<ime>.workers.dev';
const TURNSTILE_SITEKEY = '<Site Key iz koraka 2>';
```

Sigurnosna politika i skripta obrasca čitaju te dvije vrijednosti — ništa drugo u toj datoteci ne treba dirati.

**b) `public/_headers`** — u retku `Content-Security-Policy` (vrijedi kad je hosting na Cloudflare Pages):

- `script-src 'self' 'unsafe-inline'` → dodati ` https://challenges.cloudflare.com`
- `connect-src 'self' https://formsubmit.co` → `connect-src 'self' https://audio-form.<ime>.workers.dev`
- dodati direktivu `frame-src https://challenges.cloudflare.com;`

**c) `src/pages/pravila-privatnosti.astro`** — u odjeljku „Primatelji podataka i prijenos izvan EU-a" stavku **„Dostava poruka iz kontakt obrasca"** zamijeniti ovim:

```html
<li><strong>Dostava poruka iz kontakt obrasca</strong> — poruku iz obrasca na našu e-poštu prosljeđuje <strong>Cloudflare, Inc.</strong> (SAD), koji za nas obavlja i provjeru da obrazac šalje čovjek, a ne automatizirani program (Cloudflare Turnstile). S Cloudflareom se primjenjuje ugovor o obradi podataka; prijenos u SAD temelji se na okviru EU-US Data Privacy Framework i standardnim ugovornim klauzulama. Sadržaj poruke kod pružatelja se ne pohranjuje; tehnički zapis o isporuci (bez sadržaja poruke) čuva se najdulje 30 dana.</li>
```

U istoj datoteci:

- rečenicu da stranica ne ugrađuje sadržaj trećih strana dopuniti: provjera Turnstile učitava se tek kad posjetitelj počne ispunjavati obrazac
- ako je i hosting prešao na Cloudflare, stavku „Hosting stranice" uskladiti (GitHub Pages → Cloudflare)
- obnoviti „Zadnje ažurirano"

> Tekst objaviti **tek kad je prelazak stvarno napravljen**. Tvrdnju o nepohranjivanju sadržaja ostaviti samo ako je Email preview isključen (korak 1).

**d) `CHANGELOG.md`** — upisati prelazak.

## 5. Provjera nakon objave

- [ ] `node cloudflare-worker/test.mjs` i `npm run build` prolaze
- [ ] Na https://audio.hr kliknuti u obrazac → iznad gumba se pojavi Cloudflareova provjera
- [ ] Poslati probni upit → „Hvala! Vaša poruka je poslana"
- [ ] Poruka je stigla na `doktor@audio.hr`, pošiljatelj `obrazac@audio.hr`, nije u neželjenoj pošti; „Odgovori" ide na adresu upisanu u obrazac
- [ ] Konzola preglednika: nema greške sigurnosne politike
- [ ] Neispravna e-mail adresa → obrazac javlja grešku, ne „poslano"
- [ ] `curl -X POST https://audio-form.<ime>.workers.dev` (bez zaglavlja Origin) → `{"success":false,"error":"origin"}`
- [ ] Pošta `@audio.hr` i dalje normalno radi (jedna poruka van, jedna unutra)

## Povratak ako ne radi

U `Base.astro` vratiti `FORM_ENDPOINT` na `https://formsubmit.co/ajax/doktor@audio.hr` i `TURNSTILE_SITEKEY` na `''`, objaviti. FormSubmit ostaje aktivan, pa je povratak trenutan. Zapise na `cf-bounce` nije potrebno brisati.

Ako Cloudflare slanje ne radi, a Worker radi: ukloniti vezivanje `EMAIL` i postaviti tajnu `BREVO_API_KEY` (vidi „Rezervni put" u `README.md`) — bez izmjene koda.

## Nakon uspješnog prelaska

- [ ] Preuzeti i arhivirati Cloudflareov ugovor o obradi podataka (Data Processing Addendum)
- [ ] Dopuniti evidenciju aktivnosti obrade: izvršitelj Cloudflare; FormSubmit uklonjen
- [ ] `upute/infrastruktura.html` i `upute/tehnicka-dokumentacija.md`: upisati novo stanje i obnoviti PDF (`scripts/upute-pdf.bat`)
- [ ] Nakon 30 dana bez problema: iz `Base.astro` ukloniti polja `_subject`, `_template`, `_captcha` (ostatak FormSubmita)
