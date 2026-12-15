# Tehnička dokumentacija — audio.hr

Za osobu koja preuzima održavanje stranice. Pretpostavlja poznavanje Gita, Node.js-a i osnova web-razvoja; ne pretpostavlja nikakvo znanje o ovom projektu.

**Stanje na dan:** 4. prosinca 2026.

Povezano: [`infrastruktura.pdf`](infrastruktura.pdf) (pregled za vlasnika), [`upute-za-uredjivanje.pdf`](upute-za-uredjivanje.pdf) (urednici), [`../HANDOVER.md`](../HANDOVER.md) (vlasništvo, računi, incidenti), [`../CHANGELOG.md`](../CHANGELOG.md) (povijest promjena).

## 1. Sažetak

- Statična stranica: **Astro 7** + **@astrojs/markdoc**. Nema baze, nema poslužiteljskog koda, nema kolačića.
- Sadržaj je u repozitoriju (`.mdoc` i `.json`); urednici ga mijenjaju kroz **Pages CMS**, koji sprema commit izravno na `main`.
- Svaki commit na `main` gradi i objavljuje stranicu na **GitHub Pages** (GitHub Actions).
- Jedina vanjska ovisnost u radu stranice: **FormSubmit** (kontakt obrazac).

## 2. Gdje je što

| Što | Gdje |
|---|---|
| Repozitorij | GitHub `ustanova-za-zdravstvenu-skrb-audio/audio-website`, grana `main` = produkcija |
| Hosting | GitHub Pages, vlastita domena `audio.hr` (`public/CNAME`) |
| CMS | Pages CMS, `app.pagescms.org`; prečica `https://audio.hr/admin` (`src/pages/admin.astro`) |
| Domena | registar .hr domena (CARNET, `domene.hr`); pristup ima ravnatelj (poveznica za prijavu stiže na njegovu e-adresu). Vrijedi do **27.6.2027.**; produžuje se i naplaćuje svake godine, CARNET prije isteka šalje obavijest ravnatelju |
| DNS zona | Bluehost (`ns1.bluehost.com`, `ns2.bluehost.com`) |
| E-pošta `@audio.hr` | Bluehost (`mail.audio.hr` → `box2160.bluehost.com`) — nije dio stranice |
| Kontakt obrazac | FormSubmit (`formsubmit.co`) → e-pošta ustanove |
| Kopija izvan GitHuba | predviđen Codeberg; `mirror.yml` čeka pristupne podatke |
| Vanjski nadzor | predviđen UptimeRobot; još nije postavljen |

### DNS zapisi o kojima stranica ovisi

| Zapis | Vrijednost |
|---|---|
| `audio.hr` A | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (GitHub Pages) |
| `www.audio.hr` CNAME | `ustanova-za-zdravstvenu-skrb-audio.github.io` |
| `_github-pages-challenge-ustanova-za-zdravstvenu-skrb-audio` TXT | potvrda domene u GitHub organizaciji (dodano 8.12.2026.) — **ne brisati**; bez njega netko drugi može vezati poddomenu uz svoju stranicu |

Zapise za poštu (MX, SPF, DKIM, DMARC) **ne mijenjati** bez provjere s ustanovom — pošta je u svakodnevnoj upotrebi.

## 3. Lokalni rad

Potrebno: Node.js 24.

```bash
git pull --rebase org main   # urednici commitaju izravno na main
npm ci
npm run dev                  # http://127.0.0.1:4321
npm run build                # astro build + scripts/prefix-base-path.mjs → dist/
```

`scripts/prefix-base-path.mjs` nakon izgradnje dodaje prefiks putanjama kad je postavljena varijabla `BASE_PATH` (objava u podmapi). Na produkciji je `BASE_PATH=/`, pa skripta ne mijenja ništa.

## 4. Struktura koda

| Putanja | Sadržaj |
|---|---|
| `src/layouts/Base.astro` | Zajednički okvir svih stranica: `<head>`, zaglavlje, podnožje, kontakt obrazac i njegova skripta, sigurnosne oznake (CSP), Open Graph, schema.org |
| `src/pages/` | Po jedna datoteka po stranici: `index`, `o-nama`, `usluge`, `tim`, `ordinacije`, `novosti/`, `pravila-privatnosti`, `404`, `admin` (preusmjeravanje u CMS), `sitemap.xml.js` |
| `src/components/` | `ContactInfo.astro`, `StreetMap.astro` (karte kao lokalni SVG) |
| `src/content/novosti/*.mdoc` | Novosti (Markdoc); shema u `src/content.config.ts` |
| `src/data/*.json` | Podaci iz CMS-a: `obavijest`, `tim`, `usluge`, `usluge-hzzo`, `kontakt`; `hzzo-ikone.json` se ne uređuje kroz CMS |
| `src/lib/` | Pomoćne funkcije: datum, telefonski brojevi, obogaćeni tekst |
| `public/` | Datoteke koje se poslužuju nepromijenjene: `style.css`, `fonts/`, `images/`, `robots.txt`, `.well-known/security.txt`, `CNAME`, `_headers` |
| `.pages.yml` | Definicija CMS-a: koje zbirke i polja urednik vidi |
| `.github/workflows/` | `deploy-pages.yml`, `monitor.yml`, `mirror.yml` |
| `cloudflare-worker/` | Pripremljen vlastiti posrednik za obrazac (nije uključen): kod, test, `README.md` i `CUTOVER.md` s postupkom prelaska |
| `upute/` | Dokumentacija; nije dio objavljene stranice |

## 5. Sadržajni model (CMS)

| U CMS-u | Datoteka | Koristi se na |
|---|---|---|
| Novosti | `src/content/novosti/*.mdoc` (`title`, `date`, `summary`, `coverImage`) | `/novosti`, naslovnica |
| Obavijesna traka | `src/data/obavijest.json` | vrh svih stranica |
| Tim | `src/data/tim.json` | `/tim` |
| Usluge (naslovnica) | `src/data/usluge.json` | naslovnica |
| Kontakt i ordinacije | `src/data/kontakt.json` | podnožje, `/ordinacije`, schema.org |
| HZZO usluge i FAQ | `src/data/usluge-hzzo.json` | `/usluge` |

Slike iz CMS-a spremaju se u `public/images/` i poslužuju s `/images/`.

**Novo polje u CMS-u:** dodati ga u `.pages.yml`, zatim (za novosti) u shemu u `src/content.config.ts`, pa ga ispisati u odgovarajućoj stranici. Polje koje postoji u `.pages.yml`, a nema ga u shemi, Astro tiho odbacuje.

**Ne može se kroz CMS** (traži izmjenu koda): tekstovi naslovnog slidera, „O nama", pravila privatnosti, popis privatnih usluga, karte.

Adresa novosti nastaje iz imena datoteke. Preimenovanje datoteke mijenja adresu i ruši stare poveznice.

## 6. Objava

`deploy-pages.yml` se pokreće na svaki push na `main`: `withastro/action` (Node 24) gradi stranicu, `actions/deploy-pages` je objavljuje. Ako izgradnja padne, živa stranica ostaje na prethodnoj verziji.

Repozitorijske varijable (Settings → Secrets and variables → Actions → Variables):

| Varijabla | Vrijednost |
|---|---|
| `ENABLE_GITHUB_PAGES` | `true` |
| `PAGES_SITE_URL` | `https://audio.hr` |
| `PAGES_BASE_PATH` | `/` |

Provjera nakon objave: `gh run list` → zadnji „Deploy to GitHub Pages" je zelen i odnosi se na vaš commit; stranica vraća 200 i prikazuje izmjenu.

## 7. Sigurnost

- **CSP** se šalje kao `<meta>` u `Base.astro`, jer GitHub Pages ne može slati vlastita HTTP zaglavlja. `connect-src` se izvodi iz konstante `FORM_ENDPOINT` na vrhu iste datoteke. Novi vanjski izvor (skripta, okvir, font) neće raditi dok se ne doda u CSP.
- `frame-ancestors` kroz `<meta>` ne djeluje, pa je zaštita od prikaza u tuđem okviru izvedena skriptom. Prava zaglavlja pripremljena su u `public/_headers` i stupaju na snagu tek na Cloudflare Pages.
- Fontovi su lokalni (`public/fonts/`); stranica ne učitava ništa s tuđih poslužitelja osim poziva obrasca.
- Grana `main`: zabranjeno brisanje i prepisivanje povijesti, pravilo vrijedi i za administratore. Pull request nije obavezan — CMS mora moći spremati izravno.
- GitHub Actions: dopuštene samo navedene akcije, sve vezane na SHA commita. Nova akcija traži i dopunu popisa dopuštenih (Settings → Actions → General).
- Organizacija: obavezna dvostruka provjera prijave (2FA); članovi ne mogu brisati repozitorij ni mijenjati mu vidljivost.
- Domena `audio.hr` potvrđena je u GitHub organizaciji (Settings → Pages → Verified domains), pa je nitko izvan organizacije ne može koristiti na GitHub Pagesu.
- Dependabot: tjedni prijedlozi za npm i GitHub Actions. Prije spajanja mora proći `npm ci && npm run build`.

## 8. Kontakt obrazac

Obrazac je u `Base.astro` i šalje se skriptom (`fetch`) na `FORM_ENDPOINT`. Neuspjelo slanje prikazuje se korisniku, uz telefon i e-mail kao rezervu.

FormSubmit je besplatan servis izvan EU-a: ne navodi pravnu osobu ni mjesto poslužitelja, ne nudi ugovor o obradi podataka, a poruke čuva 30 dana (provjereno 4.12.2026. na formsubmit.co). Zaštita reCAPTCHA je na ovom obrascu isključena (slanje skriptom); ostaje samo skriveno polje protiv robota. Za zdravstvenu ustanovu to je neusklađenost s GDPR-om koju treba ukloniti.

**Zamjena je pripremljena, nije uključena** (`cloudflare-worker/`):

- `form-relay.js` — Cloudflare Worker koji poruku šalje preko **Cloudflare Email Sending** na potvrđenu adresu ustanove. Jedan pružatelj, s ugovorom o obradi; bez API ključa. Rezervni put u istom kodu: Brevo.
- Provjera **Turnstile** protiv robota. Na stranici se uključuje konstantom `TURNSTILE_SITEKEY` u `Base.astro`; dok je prazna, ništa se ne učitava i sigurnosna politika ne sadrži Cloudflareove adrese. Skripta se učitava tek kad posjetitelj dotakne obrazac.
- `test.mjs` — 25 provjera logike: `node cloudflare-worker/test.mjs`.
- `CUTOVER.md` — postupak prelaska (Cloudflare sučelje, dva retka u `Base.astro`, `_headers`, gotov tekst za pravila privatnosti, provjere, povratak).

Uvjet: DNS domene na Cloudflareu. Pravo slanje nije isprobano, jer računa još nema; usluga slanja je u fazi Beta.

Probne poruke završavaju u pravom sandučiću ustanove — slati ih samo uz dogovor.

## 9. Nadzor i rezervna kopija

- `monitor.yml`: provjerava naslovnicu, ključne podstranice i certifikat. Pokreće se nakon svake objave (`workflow_run`) i po rasporedu (`7,37 * * * *`). **Zakazana pokretanja GitHub izvršava rijetko**: od 4.12.2026. oko dvaput dnevno umjesto dvaput na sat (provjereno 15.12.2026.; 25 pokretanja, sva uspješna), pa stalni nadzor mora biti vanjski.
- `mirror.yml`: gura cijeli repozitorij na drugu Git platformu nakon svakog pusha i ponedjeljkom. Preskače se dok nisu postavljeni secret `MIRROR_TOKEN` te varijable `MIRROR_USER` i `MIRROR_URL` (adresa bez `https://`).
- Vraćanje od nule: klonirati → `npm ci` → `npm run build` → objaviti `dist/` na bilo kojem hostingu za statične stranice. Provjereno 3.12.2026.

## 10. Pravila rada

- Svaka promjena koda upisuje se u `CHANGELOG.md`, najnovije na vrhu.
- Push ide samo na remote organizacije (`org`).
- Prije rada uvijek `git pull --rebase`.
- Sadržaj se ne izmišlja: tekstovi, cijene, radno vrijeme i imena dolaze od ustanove.
- Nakon svake objave provjeriti živu stranicu.

## 11. Otvoreno (stanje 8.12.2026.)

| Što | Ovisi o |
|---|---|
| Kopija izvan GitHuba (Codeberg) | račun na adresi ravnatelja, izvođač kao član |
| Vanjski nadzor (UptimeRobot) | račun na adresi ravnatelja, dva primatelja alarma |
| Obrazac preko vlastitog posrednika (Cloudflare) umjesto FormSubmita — **prvo nakon selidbe DNS-a** | Cloudflare račun ustanove; DNS na Cloudflareu |
| Hosting i DNS na Cloudflare; repozitorij tada privatan | Cloudflare račun; promjena nameservera |
| SPF zapis: ukloniti IP adresu `157.230.22.229` (ravnatelj ne zna čija je). Izvještaji za 8.–14.12.2026. pregledani su 15.12.: 443 poruke, sve s poslužitelja pružatelja pošte, ta adresa se ne pojavljuje | izmjena DNS zapisa (pristup ravnatelja) |
| DMARC s `p=none` na strožu politiku | uređeni SPF/DKIM za poštu |

**Riješeno 8.12.2026.:** stara WordPress stranica uklonjena je sa starog hostinga (datoteke i baza; kopiju čuva ravnatelj); domena potvrđena u GitHubu; uklonjeni DNS zapisi `webmail`, `ftp` i `cpanel`; DMARC zapisu dodana adresa za izvještaje (`rua`), politika i dalje `p=none`. Stari hosting (Bluehost) **ostaje** — na njemu je pošta `@audio.hr`; selidba pošte nije u planu (odluka izvođača, 9.12.2026.).

Ovaj odjeljak se pri završetku projekta zamjenjuje konačnim stanjem.
