# Changelog — audio.hr

Kronološki popis svih promjena na web stranici **Ustanove za zdravstvenu skrb AUDIO** (audio.hr).
**Najnovije je na vrhu.**

> 👤 **Novi agent / developer — pročitaj ovo PRVO.** Ovdje vidiš što je zadnje napravljeno i u kojem je stanju projekt.
>
> ⚠️ **PRAVILO: svaka nova promjena MORA se dopisati ovdje** — kratki opis riječima, pod današnjim datumom, **najnovije na vrhu** — prije ili odmah nakon commita. Ne preskakati.

---

## 2026-12-15 — Nadogradnja paketa i čišćenje pomoćnih repozitorija
- **Paketi:** Astro 7.4.14 → 7.5.1, `@astrojs/markdoc` 2.1.5 → 2.1.7. Pomoćni paket `css-what` prisilno podignut na 8.1.0 (`overrides` u `package.json`) jer GitHub za stariju inačicu javlja dva sigurnosna upozorenja srednje težine, a automatski ispravak nije bio moguć. Paket radi samo pri izgradnji stranice. Kad `svgo` počne sam tražiti inačicu 8.1 ili noviju, `overrides` se može maknuti.
- **Provjera:** izgrađena stranica prije i poslije nadogradnje je istovjetna (svih 35 datoteka); `npm audit` 0; provjere posrednika za obrazac 25/25.
- **Dokumentacija usklađena:** zakazani nadzor se pokreće, ali rijetko (oko dvaput dnevno) — vanjski nadzor ostaje potreban; izvještaji o pošti za 8.–14.12. pregledani (443 poruke, sve s poslužitelja pružatelja pošte; nepoznata adresa iz SPF zapisa se ne pojavljuje). DNS nije mijenjan.
- **Obrisani repozitoriji** `sub-webmail`, `sub-ftp`, `sub-cpanel` u organizaciji. Čuvali su tri poddomene dok su postojali njihovi DNS zapisi; zapisi su obrisani 8.12., pa repozitoriji više nisu trebali.

## 2026-12-08 — Poziv s ravnateljem: čišćenje starog hostinga i zaštita domene
Izmjene su napravljene izvan repozitorija (DNS, stari hosting, GitHub postavke); stranica, DNS zapisi pošte i poslužitelj pošte provjeravani su izvana tijekom i nakon poziva. Dokumentacija je usklađena 9.12.
- **Stara WordPress stranica uklonjena** sa starog hostinga (datoteke i baza). Bila je i dalje dostupna s interneta (na pomoćnoj adresi starog hostinga), iako ju je zamijenila ova stranica. Kopiju čuva ravnatelj.
- **Domena `audio.hr` potvrđena u GitHub organizaciji** (TXT zapis `_github-pages-challenge-…`). Zapis mora ostati u DNS-u.
- **DNS:** uklonjeni zapisi `webmail`, `ftp` i `cpanel`. Izvoz cijele zone prije izmjena čuva izvođač. MX, SPF i DKIM zapisi nisu dirani.
- **DMARC** zapisu dodana adresa za izvještaje (`rua`); politika ostaje `p=none`. SPF nije mijenjan — čeka pregled izvještaja.
- Ravnateljev GitHub račun: dvostruka provjera aplikacijom kao glavnom metodom (SMS ostaje rezerva), kodovi za oporavak preuzeti. Stara javna kopija koda na osobnom računu obrisana.
- Domena vrijedi do 27.6.2027.; produžuje se svake godine.
- **Dok.:** `upute/tehnicka-dokumentacija.md` i `upute/infrastruktura` usklađeni s novim stanjem. Stari hosting ostaje zbog pošte.

## 2026-12-04 — Kontakt obrazac: pripremljen prelazak na Cloudflare (nije uključeno)
- **Zašto:** provjera FormSubmita pokazala je da servis ne navodi pravnu osobu ni mjesto poslužitelja, ne nudi ugovor o obradi podataka i čuva poruke 30 dana. Za zdravstvenu ustanovu to treba zamijeniti.
- **Novi plan:** poruku šalje vlastiti Worker preko **Cloudflare Email Sending** (od 11/2026. dostupno na besplatnom planu, na potvrđene adrese) — Brevo više nije potreban i ostaje samo kao rezervni put u istom kodu. Uvjet: DNS domene na Cloudflareu.
- **`cloudflare-worker/form-relay.js`** prepisan: slanje preko Cloudflarea ili Brevoa, provjera **Turnstile**, tekstna inačica poruke, bez zapisivanja u dnevnik. Novi `test.mjs` (25 provjera, prolaze), `wrangler.toml`; `README.md` i `CUTOVER.md` prepisani.
- **`src/layouts/Base.astro`:** podrška za Turnstile iza konstante `TURNSTILE_SITEKEY`. **Prazna je, pa se na živoj stranici ništa ne mijenja** — sigurnosna politika i ponašanje obrasca isti su kao prije (uspoređeno s prethodnom izgradnjom). S upisanim probnim ključem provjereno lokalno u pregledniku: provjera se pojavi kad se dotakne obrazac, nema grešaka sigurnosne politike.
- **Nije isprobano:** pravo slanje preko Cloudflarea — računa još nema.

## 2026-12-04 — Mapa `upute/` (PDF upute)
- **Ispravak u dokumentaciji:** FormSubmit je bio opisan kao servis u SAD-u; provjerom se pokazalo da ne navodi ni pravnu osobu ni mjesto poslužitelja i ne nudi ugovor o obradi. Opis ispravljen u `upute/` i `cloudflare-worker/README.md`.
- **`upute/tehnicka-dokumentacija.md`** — dokument za osobu koja preuzima održavanje: arhitektura, struktura koda, sadržajni model, objava, sigurnost, obrazac, nadzor, pravila rada, otvorene stavke. `HANDOVER.md` sada imenuje pružatelje (Bluehost, FormSubmit).
- **Dopuna:** `infrastruktura.pdf` sada imenuje pružatelje: pošta i DNS na Bluehostu, planirana kopija na Codebergu, planirani vanjski nadzor UptimeRobot.
- **`upute/upute-za-uredjivanje.pdf`** — priručnik za urednike sa slikama zaslona: prijava, novosti, slike, obavijesna traka, tim, usluge, kontakt i radno vrijeme, objava.
- **`upute/infrastruktura.pdf`** — pregled sustava: dijelovi i gdje su, put izmjene do stranice, zaštite, nadzor i kopija, osobni podaci, otvorena pitanja.
- PDF-ovi nastaju iz istoimenih `.html` datoteka; obnavljaju se sa `scripts/upute-pdf.bat`. Mapa nije dio objavljene stranice. Poveznice dodane u `README.md` i `HANDOVER.md`.

## 2026-12-04 — Popravljena prečica /admin
- Pages CMS je promijenio oblik adrese (dodan dio `/github/`), pa je `https://audio.hr/admin` vodio na „Page not found". Adresa u `src/pages/admin.astro` ispravljena; provjereno u pregledniku.

## 2026-12-04 — Nadzor se pokreće i nakon svake objave
- `monitor.yml` dobio okidač `workflow_run` (nakon „Deploy to GitHub Pages"). Razlog: GitHub u ovom repozitoriju dosad nije pokrenuo **nijedan** zakazani posao (ni `*/30`, ni `7,37`; provjereno do 08:17 UTC), iako ručna pokretanja prolaze. Raspored ostaje u datoteci. Stalni nadzor zato mora biti vanjski (UptimeRobot) — vidi `_ops/AUDIO-koraci-za-Roka.md`, korak 3.

## 2026-12-04 — Priprema prelaska obrasca na EU-relay
- **Adresa obrasca na jednom mjestu:** `FORM_ENDPOINT` na vrhu `src/layouts/Base.astro`. Iz nje se izvode i sigurnosna politika (`connect-src`) i skripta obrasca, pa je prelazak na EU-relay izmjena jednog retka. Ponašanje je nepromijenjeno — provjereno u pregledniku (obrazac i dalje šalje na istu adresu, s istim poljima).
- **Kontrolna lista prelaska:** `cloudflare-worker/CUTOVER.md` — preduvjeti, tri izmjene (adresa, `_headers`, gotov tekst za pravila privatnosti), test i povratak.

## 2026-12-04 — Primopredaja, nadzor, metapodaci, pristupačnost (6. krug)
- **Nadzor — popravljen raspored:** zakazani nadzor se nije pokretao (1,5 h bez ijednog automatskog izvođenja; ručna su prolazila). GitHub odgađa/preskače poslove zakazane točno na puni sat i pola sata, pa je raspored pomaknut na **:07 i :37**.
- **Primopredaja:** novi [`HANDOVER.md`](HANDOVER.md) (vlasništvo, od čega se sustav sastoji, svakodnevni rad, održavanje, vraćanje iz kopije, što kad nešto pođe po zlu, predaja drugom izvođaču) i [`LICENSE`](LICENSE) (kod i sadržaj su vlasništvo ustanove; iznimke: biblioteke, fontovi, OpenStreetMap). `README.md` prepisan — opisivao je staro probno okruženje. `package.json`: `private` + `UNLICENSED` (umjesto pogrešnog ISC).
- **Provjera vraćanja (restore-test):** repozitorij kloniran u prazan folder → `npm ci` → `npm run build`: izgradnja prolazi, 18/18 slika i fontova i 14/15 tekstualnih datoteka istovjetno živoj stranici (jedna razlika = prekid veze pri usporedbi, ponovljeno ispod).
- **Pregled poveznice na društvenim mrežama i u porukama (Open Graph):** naslov, opis i slika — do sada je poveznica na audio.hr u WhatsAppu/Viberu/Facebooku bila bez pregleda.
- **Strukturirani podaci za tražilice (schema.org `MedicalClinic`):** naziv, adrese, telefoni i e-mail obje lokacije — generiraju se iz `kontakt.json` (CMS), ništa nije upisano ručno.
- **Pristupačnost:** poveznica „Preskoči na sadržaj" (vidljiva samo pri kretanju tipkovnicom) i oznaka glavnog sadržaja `<main>` na svim stranicama (do sada samo na naslovnici).
- **Pripremljeno za Cloudflare Pages:** `public/_headers` s pravim sigurnosnim zaglavljima (HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, CSP s `frame-ancestors`). GitHub Pages datoteku ignorira; stupa na snagu kad se hosting prebaci.

## 2026-12-03 — Hardening, 5. krug (nakon neovisnog skena)
- **Zaštita od clickjackinga (privremena):** kratka skripta u `<head>` (`Base.astro`) — ako je stranica učitana u tuđem okviru (iframe), sadržaj se sakrije i stranica pokuša izaći iz okvira. Provjereno u pregledniku: u tuđem okviru prazno, izravno otvorena radi normalno. Trajno rješenje (HTTP zaglavlje `frame-ancestors`/`X-Frame-Options`) dolazi s Cloudflareom.
- **GitHub postavke:** deploy okolina `github-pages` — administratori više ne mogu zaobići pravilo „samo grana `main`"; na glavnom repou isključeni Issues i Projects (nisu se koristili; manje površine za spam); u organizaciji uključene sigurnosne zadane postavke za NOVE repoe (Dependabot upozorenja, secret scanning + push protection).
- **Pomoćni repoi `sub-webmail`/`sub-ftp`/`sub-cpanel`:** isključeni wiki/issues/projects, uključeni secret scanning + push protection + Dependabot upozorenja, zaštićena grana `main` (i za administratore).
- **Nalaz skena koji NIJE rješiv iz koda (čeka Dragu, cPanel):** stara WordPress stranica audio.hr i dalje radi na Bluehost poslužitelju (nije vidljiva posjetiteljima audio.hr, ali je dostupna preko tehničke adrese hostinga) — treba je sigurnosno kopirati pa obrisati. Detalji i koraci: `_ops/RUNBOOK-audio-poziv-s-Dragom.md`, korak 9.

## 2026-12-03 — Hardening, 4. krug (poddomene, backup workflow, čišćenje)
- **Zatvorena rupa „preuzimanje poddomene" (privremeno rješenje):** `webmail.audio.hr`, `ftp.audio.hr` i `cpanel.audio.hr` pokazuju DNS-om na GitHub Pages, a nitko ih nije držao — bilo tko na GitHubu mogao ih je zauzeti i ondje prikazivati svoj sadržaj. Sad ih drže tri mala repoa u organizaciji ustanove (`sub-webmail`, `sub-ftp`, `sub-cpanel`) koji samo preusmjeravaju na https://audio.hr/. **Ne brisati te repoe dok DNS zapisi postoje.** Trajno rješenje (Bluehost cPanel): obrisati ta tri DNS zapisa + verificirati domenu u postavkama organizacije.
- **Backup workflow pripremljen (`.github/workflows/mirror.yml`):** na svaki push + tjedno gura sve grane i tagove na neovisnu platformu izvan GitHuba (npr. Codeberg). **Neaktivan dok se ne postave** secret `MIRROR_TOKEN` i varijable `MIRROR_USER`, `MIRROR_URL` — do tada se uredno preskače.
- **Ažurirana ovisnost:** `@astrojs/markdoc` 2.0.4 → 2.1.5 (Dependabot PR #1). Prije spajanja izgrađeno lokalno: generirani sajt **identičan** prethodnom, 0 ranjivosti.
- **Obrisana zaostala grana `gh-pages`** (stari staging deploy iz srpnja; Pages je ne koristi jer se objavljuje preko Actions).
- **Obrisan stari osobni repo** `roko222211/audio-website` (Roko) — njegova javna kopija sajta (stara verzija, forma na privatni Gmail) više ne postoji. Lokalno ostaje samo remote `org`.

## 2026-12-03 — Hardening, 3. krug (nakon detaljne revizije živog sajta, DNS-a i GitHuba)
- **`/admin` popravljen:** poveznica na CMS je vodila na stari osobni repo (`roko222211/audio-website`) — izmjene ondje nikad ne bi došle na audio.hr. Sad vodi na živi repo ustanove.
- **Kanonski URL:** svaka stranica ima `<link rel="canonical">` na `https://audio.hr/...` (tražilice ne indeksiraju kopije sajta); 404 ga nema.
- **Content-Security-Policy (preko `<meta>`):** GitHub Pages ne može slati sigurnosna HTTP zaglavlja, pa je politika u HTML-u: dopušteni samo vlastiti resursi + slanje obrasca na formsubmit.co; blokirane tuđe skripte, pluginovi, `<base>` otmica i slanje podataka na nepoznate domene. Namjerno labava (`'unsafe-inline'`) jer sajt ima inline skripte. Provjereno u pregledniku: 0 prekršaja, fontovi/slike/slider/izbornik rade. + `referrer` politika. *(HSTS i zaštita od clickjackinga i dalje traže Cloudflare — meta to ne može.)* ⚠️ Kad se forma prebaci na EU-relay, Worker URL treba dodati u `connect-src` (konstanta `csp` u `Base.astro`).
- **CMS tekst — sigurnije poveznice:** `src/lib/richtext.js` sad dopušta samo `http(s)`, `mailto:`, `tel:` i interne adrese te escapa navodnike (nije moguće ubaciti `javascript:` ni „iskočiti" iz atributa). Postojeći sadržaj nepromijenjen.
- **`robots.txt`, `sitemap.xml`, `.well-known/security.txt`:** dodani (sitemap se generira sam, uključuje novosti; security.txt upućuje na ravnateljstvo@).
- **Monitoring proširen:** uz naslovnicu provjerava i 6 podstranica, CSS, fontove i www-preusmjerenje; dodan **keep-alive** korak jer GitHub sam gasi zakazane workflowe nakon 60 dana bez aktivnosti u repou (nadzor bi se tiho ugasio).
- **EU-relay Worker (još neuključen) ojačan:** prihvaća samo zahtjeve s `Origin: https://audio.hr`, ograničenje učestalosti po IP-u (5 / 10 min), provjera e-mail adrese i duljine polja — da se skriptom ne može potrošiti Brevo kvota i tiho ugasiti obrazac.
- **GitHub postavke (API, ne dira kod):** zaštita grane `main` sad vrijedi **i za administratore** (`enforce_admins`); Actions ograničene na GitHubove + `withastro/action` i tri setup-akcije koje ona interno koristi (`pnpm/action-setup`, `oven-sh/setup-bun`, `denoland/setup-deno`), uz **obavezan SHA-pin** (ako nakon Dependabot podizanja `withastro/action` deploy padne s porukom 'action not allowed', dodati novu ugniježđenu akciju u Settings > Actions > General); uključeno privatno prijavljivanje ranjivosti.
- **Nalazi koji čekaju (nisu izvedivi iz koda):** (1) ⚠️ `webmail.`/`ftp.`/`cpanel.audio.hr` pokazuju na GitHub Pages a nisu zauzeti → moguće preuzimanje poddomene; rješenje = obrisati ta 3 DNS zapisa + verificirati domenu u org postavkama (Bluehost cPanel, Drago); (2) org zahtjev za 2FA — API ga ne prima, uključuje se ručno u postavkama orga (oba člana već imaju 2FA); (3) stara kopija na `roko222211.github.io/audio-website` još živa (forma šalje na privatni Gmail) — ugasiti Pages ručno (API ne dopušta).

## 2026-12-03 — Hardening: besplatni monitoring (GitHub Action)
- **Nadzor žive stranice bez vanjskog računa:** novi workflow `.github/workflows/monitor.yml` svakih 30 min provjerava: (1) vraća li `audio.hr` HTTP 200, (2) je li sadržaj prisutan (traži „Ustanova za zdravstvenu skrb AUDIO" — hvata prazan/razbijen deploy koji i dalje vraća 200), (3) **koliko dana do isteka SSL certifikata** (alarm ako < 21 dan), + info o http→https redirectu. Ako bilo što padne, job faila → GitHub šalje e-mail vlasniku repoa. Pokriva najveći dio „monitoring" dimenzije odmah i besplatno. *(Napomena: ako padne sam GitHub, Action se neće izvršiti — zato kasnije dolazi UptimeRobot kao nezavisna vanjska točka + push; traži račun = Rokova akcija.)*

## 2026-12-03 — GDPR usklađenost (1. dio: fontovi + politika)
- **Google Fonts → self-host:** fontovi (Fraunces + Inter) više se NE povlače s Google CDN-a nego se poslužuju s vlastitog poslužitelja (`public/fonts/*.woff2` + `public/fonts/fonts.css`, varijabilni, latin + latin-ext za čćšžđ, `font-display: swap`, preload za Inter/Fraunces). Maknute 3 Google `<link>` linije iz `Base.astro`. Razlog: automatsko slanje IP adrese posjetitelja Googleu (SAD) bez privole = GDPR/ePrivacy problem (münchenska presuda). Provjereno: u cijelom `dist/` nema nijednog poziva na `fonts.googleapis`/`fonts.gstatic`.
- **Politika privatnosti — usklađena:** (1) **jedna pravna osnova** umjesto pomiješane „privola + (b) + (f)" → sad legitimni interes čl. 6(1)(f) za upite / čl. 6(1)(b) za zahtjev za termin (privola maknuta jer je ovdje pogrešan temelj); (2) **konkretan rok čuvanja** („u pravilu do 6 mjeseci"); (3) **točan opis prijenosa izvan EU po svakom obrađivaču** — GitHub/Microsoft je DPF-certificiran (tvrdnja sad istinita), Google Fonts maknut (self-host), FormSubmit opisan pošteno + najavljena zamjena EU-rješenjem (maknuta ranija netočna tvrdnja o „SCC/DPF" jamstvima koje nije imao); (4) precizirano da nema kolačića ni vanjskog sadržaja koji prati, samo tehnički nužna lokalna pohrana.
- **Napomene uz obrasce:** maknuto „Slanjem prihvaćate obradu" (uokvirivalo kao privolu) → neutralno „Slanjem nam upućujete upit koji obrađujemo radi odgovora…" (naslovnica + /usluge).
- **Pripremljen EU-relay za formu (još nije uključen):** gotov Cloudflare Worker + upute u `cloudflare-worker/` (Worker na EU-rubu → Brevo FR → doktor@audio.hr; ne traži prebacivanje DNS-a). Aktivira se kad se otvore Cloudflare + Brevo računi; tada forma prelazi s FormSubmita na EU-relay i politika se finalizira. **FormSubmit do tada ostaje živ** (ništa se ne ruši).

## 2026-12-03 — Hardening: GitHub Actions pinani na commit-SHA
- **Lanac opskrbe (supply chain):** sve tri GitHub Actions u deploy workflowu pinane s pomičnog taga na **puni commit-SHA** (`actions/checkout` v7.0.1, `withastro/action` v6.1.4, `actions/deploy-pages` v5.0.1). Zašto: deploy job smije pisati na živi sajt; da je netko „premjestio" tag na zlonamjeran commit, mogao bi otrovati objavljenu stranicu. SHA-pin to zatvara. Dependabot i dalje automatski podiže SHA-eve (uz komentar verzije). *(Neovisno potvrdila dva vanjska stručnjaka kao jedini preostali realni put do kompromitacije žive stranice.)*

## 2026-12-03 — Sigurnosno ojačavanje (hardening), 1. dio
- **404 stranica:** dodana vlastita, brendirana stranica za nepostojeće URL-ove (`src/pages/404.astro`, `noindex`) — do sada je GitHub Pages prikazivao generički „File not found". Sada posjetitelj dobije poruku u stilu sajta + gumbe natrag na naslovnicu / usluge / kontakt.
- **Ovisnosti (npm audit):** popravljeno 11 sigurnosnih upozorenja (svgo, vite, zod, source-map-js) kroz `npm audit fix` → **0 ranjivosti**. Napomena: sve su bile u build-alatima (Astro/Vite), ne u objavljenom statičkom sajtu, pa nisu utjecale na živu stranicu — ali čistimo radi higijene. Build provjeren (10 stranica, prolazi).
- **Dependabot:** dodan `.github/dependabot.yml` (tjedna provjera npm + GitHub Actions ovisnosti, grupirano). GitHub će sam otvarati PR-ove za sigurnosna/verzijska ažuriranja.
- **GitHub sigurnost (preko API-ja, ne dira kod):** uključeni **secret scanning + push protection** (blokira slučajno gurnuto lozinke/tokene), **Dependabot security updates** (auto-PR za ranjivosti) i **vulnerability alerts**; postavljena **zaštita grane `main`** (blokirano force-push i brisanje grane — direktni deploy-push i dalje radi).
- **.gitignore:** dodani `.env`, `.env.*`, `*.pem`, `*.key` — da se tajne (lozinke/tokeni/ključevi) nikad slučajno ne gurnu u javni repo.
- **Provjereno:** nema tajni u postojećem kodu, homepage i dalje 200, nova 404 stranica živa na produkciji.
- ⚠️ **Nije dirano:** e-pošta/MX (Bluehost), DNS, produkcijski sadržaj. Mail i živa stranica rade nepromijenjeno.

## 2026-09-28
- **Hero slider:** maknuta akcentna crtica iznad naslova (`.hs-text::before`) — djelovala kao „AI" kliše.
- **Naslovnica — „Zašto AUDIO":** maknuta kartica „Pristupačna lokacija" (ostaju 3: Briga za pacijente, Iskusni stručnjaci, Moderan dijagnostički centar).
- **Naslovnica — hero slider:** naslovnica dobila rotirajući hero slider sa 6 usluga (privatna obiteljska medicina, Mounjaro program, specijalističke ambulante, ultrazvučna dijagnostika, kožne promjene, akupunktura) i pravim editorial fotografijama (optimizirane ~100 KB). Auto-izmjena 5 s + strelice/točke, suptilan Ken Burns zoom, postupan ulazak teksta, gumbi „Saznajte više" + „Naručite se". Na mobilnom **split-prikaz** (slika gore u prirodnom kadru + tekst na plavoj podlozi dolje) da se široke slike ne sijeku; slike poravnate desno (3. slika na 70 % da se vide monitori).
- **Naslovnica — pojednostavljena (10 → 6 sekcija):** maknute sekcija „Privatne usluge" i teaseri „O nama", „Ordinacije" i „Tim"; „Zašto AUDIO" skraćen sa 6 na 4 kartice. Ostaje: slider, Usluge, Zašto AUDIO + partneri, Novosti, Brojke, Kontakt. Stranica kraća i fokusiranija (podstranice i dalje dostupne u navigaciji).
- **/usluge — premium redizajn:** uvod skraćen na jednu rečenicu + hero podnaslov; **privatne usluge presložene u konkretan popis** (6 glavnih usluga kao kartice s opisom + odvojena grupa „Dijagnostika i pretrage": UZV, EKG, Holter tlaka, vađenje krvi, fizikalna terapija — „sve u istom danu") umjesto općenitih marketinških kartica; sav sadržaj izveden iz Draginih mailova i starog sadržaja stranice; FAQ dobio novu editorial fotografiju.
- **Anti-spam forme:** dodan „time-trap" (odbacuje slanja brža od 3 s = gotovo sigurno bot), uz postojeći honeypot. Bez CAPTCHA-e, ništa se ne prikuplja, nevidljivo pacijentu, GDPR-čisto. *(Odlučeno protiv Web3Forms+Turnstile i protiv obaveznog polja telefon — nepotrebno / GDPR rizik za trenutni volumen.)*
- **Kontakt forma → `doktor@audio.hr`:** endpoint prebačen (prije `ordinacija@`), FormSubmit aktiviran i testiran (stiže uredno).
- **HTTPS popravljen:** certifikat za audio.hr se danima nije izdao (GitHub je servirao svoj `*.github.io` cert → „Nije sigurno"). Riješeno ponovnim postavljanjem custom domene → izdan Let's Encrypt certifikat + uključen Enforce HTTPS. Stranica sad sigurna na `https://audio.hr`.

## 2026-09-24 — Go-live + veliki dizajn/CMS update
- **audio.hr UŽIVO:** DNS prebačen tako da web ide na GitHub Pages; e-pošta (`@audio.hr`) ostala netaknuta na starom hostingu.
- **Tim:** dodan Antonio Klarić (medicinski tehničar); Drago Paušek i Đurđica Paušek dobili oznaku „sudski vještak".
- **CMS prošireno:** radno vrijeme, adrese, telefoni/e-mailovi te HZZO usluge + FAQ sada su uredivi kroz Pages CMS. Kontakt podaci centralizirani (promjena na jednom mjestu ažurira cijelu stranicu).
- **Pravila privatnosti:** prepisana u točnu, GDPR-usklađenu verziju (AZOP, pravna osnova, obrađivači, rok čuvanja). Obrazac dobio poveznicu na politiku + napomenu da se ne šalju osjetljivi zdravstveni podaci.
- **Footer karte:** custom SVG karte s **točnim ulicama i parkovima** (podaci iz OpenStreetMapa), svijetli editorial stil s imenima najvećih ulica i pinom na adresi.
- **Footer:** redizajn (logo + kratki opis + brze poveznice, akcentna linija, čišće lokacijske kartice).
- **/ordinacije:** editorial premium kartice s mini-kartom na vrhu, simetrične, radno vrijeme uredivo iz CMS-a.
- **Kontakt sekcija:** premium izgled (svijetli band, icon-badgevi, istaknuta forma s akcentom i „glow" fokusom).
- **/usluge:** HZZO usluge posložene u **akordeon** (puno preglednije); kontakt obrazac usklađen s naslovnicom.
- **/tim:** redizajn kartica (velike okrugle slike/inicijali s teal prstenom, centrirano, hover).
- **Mobilni izbornik:** premium full-screen (velika serif tipografija, animacija stavki, hamburger→X, brzi „Nazovite nas", zaključan scroll u pozadini).
- **Prijelazi između stranica:** suptilna animacija (cross-document View Transitions, Chrome+Safari).
- **Navigacija:** redoslijed Usluge · Ordinacije · Novosti · Tim · O nama.
- **Naslovne trake podstranica:** suptilan medicinski uzorak, drugi set ikona po stranici.

## 2026-08 — Postavljanje i početni sadržaj
- Astro + Pages CMS stranica postavljena na GitHub Pages (staging), kasnije prebačena na audio.hr.
- Puni naziv ustanove posvuda (bez navodnika); O nama / Ordinacije / Tim kao zasebne stranice + teaseri na naslovnici.
- Kontakt forma (FormSubmit + honeypot); CMS uređivanje Novosti / Obavijesti / Tim / Usluge; uklonjena stara „Mounjaro" obavijest.
