# Ustanova AUDIO — web stranica (audio.hr)

Web stranica Ustanove za zdravstvenu skrb „AUDIO". Statična stranica izgrađena u Astro frameworku; sadržaj (novosti, tim, usluge, kontakt, radno vrijeme) uređuje se kroz Pages CMS i sprema u ovaj repozitorij.

- **Živa stranica:** https://audio.hr
- **Repozitorij:** `ustanova-za-zdravstvenu-skrb-audio/audio-website` (grana `main` = produkcija)
- **Hosting:** GitHub Pages (objava preko GitHub Actions)
- **CMS:** [Pages CMS](https://app.pagescms.org/) — ulaz preko https://audio.hr/admin
- **Primopredaja / tko, što, gdje:** [`HANDOVER.md`](HANDOVER.md)
- **Upute (PDF):** [`upute/`](upute/) — upute za uređivanje sadržaja sa slikama, pregled infrastrukture i [tehnička dokumentacija](upute/tehnicka-dokumentacija.md)
- **Povijest promjena:** [`CHANGELOG.md`](CHANGELOG.md) — svaka promjena se upisuje, najnovije na vrhu

## Uređivanje sadržaja (bez programiranja)

1. Otvori https://audio.hr/admin i prijavi se GitHub računom koji je član organizacije.
2. Uredi što treba:
   - **Novosti** — dodaj, uredi ili obriši objavu
   - **Obavijesna traka** — poruka na vrhu svih stranica
   - **Tim** — djelatnici i fotografije
   - **Usluge (naslovnica)**, **HZZO usluge i česta pitanja**
   - **Kontakt** — adrese, telefoni, e-mail, radno vrijeme
3. Spremi. Promjena se zapisuje u repozitorij i stranica se sama objavi za otprilike jednu minutu.

Što se u CMS-u može uređivati određuje datoteka `.pages.yml`.

## Gdje je što

| Što | Gdje |
|---|---|
| Stranice | `src/pages/` |
| Zajednički okvir (zaglavlje, podnožje, obrazac, sigurnosne oznake) | `src/layouts/Base.astro` |
| Novosti | `src/content/novosti/*.mdoc` |
| Podaci iz CMS-a | `src/data/*.json` |
| Slike | `public/images/` |
| Izgled (CSS) | `public/style.css` |
| Fontovi (poslužuju se s vlastite domene) | `public/fonts/` |
| Objava, nadzor, rezervna kopija | `.github/workflows/` |
| Vlastiti posrednik za kontakt obrazac (pripremljen, još neuključen) | `cloudflare-worker/` |
| Sigurnosna zaglavlja za Cloudflare Pages (pripremljena) | `public/_headers` |

## Lokalni rad

Potrebno: Node.js 24.

```bash
npm ci          # instalacija točno zaključanih verzija
npm run dev     # lokalni pregled na http://127.0.0.1:4321
npm run build   # izgradnja u dist/
```

## Objava

Svaki commit na granu `main` automatski se gradi i objavljuje (`.github/workflows/deploy-pages.yml`). Postavke su u repozitorijskim varijablama (Settings → Secrets and variables → Actions → Variables):

| Varijabla | Vrijednost |
|---|---|
| `ENABLE_GITHUB_PAGES` | `true` |
| `PAGES_SITE_URL` | `https://audio.hr` |
| `PAGES_BASE_PATH` | `/` |

Domena je vezana datotekom `public/CNAME` i postavkom Settings → Pages → Custom domain.

Provjera nakon objave: stranica mora vratiti 200 i prikazati izmjenu. Ako objava padne, živa stranica ostaje na prethodnoj verziji — ništa se ne ruši.

## Sigurnost i održavanje

- Grana `main` je zaštićena (nema brisanja ni prepisivanja povijesti).
- GitHub Actions su ograničene na dopušteni popis i vezane na točan commit (SHA).
- Dependabot tjedno predlaže ažuriranja; sigurnosna dolaze odmah. Prije spajanja: `npm ci && npm run build` mora proći.
- `.github/workflows/monitor.yml` provjerava živu stranicu dvaput na sat; `mirror.yml` drži rezervnu kopiju izvan GitHuba (kad je podešen).
- Sigurnosne propuste prijaviti na adresu iz `https://audio.hr/.well-known/security.txt`.
- **E-pošta `@audio.hr` nije dio ovog repozitorija** i ne ovisi o njemu. DNS zapise za poštu (MX, SPF, DKIM, DMARC) ne mijenjati bez provjere.
