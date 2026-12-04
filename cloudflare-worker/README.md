# Posrednik za kontakt obrazac (Cloudflare Worker)

Zamjenjuje FormSubmit (servis izvan EU-a, bez ugovora o obradi) vlastitim posrednikom:

```
obrazac na audio.hr  →  Worker (ovaj kod)  →  Cloudflare Email Sending  →  doktor@audio.hr
```

Jedan pružatelj (Cloudflare), s ugovorom o obradi podataka koji vrijedi za sve planove. Nema API ključa za slanje, nema dodatnog računa.

**Stanje (4.12.2026.):** kod je gotov i provjeren lokalno; **nije uključen**. Obrazac na stranici i dalje šalje preko FormSubmita dok se ne napravi prelazak iz [`CUTOVER.md`](CUTOVER.md).

## Datoteke

| Datoteka | Čemu služi |
|---|---|
| `form-relay.js` | Kod Workera |
| `test.mjs` | Provjera logike bez Cloudflare računa: `node cloudflare-worker/test.mjs` (25 provjera, ništa ne izlazi na mrežu) |
| `wrangler.toml` | Postavke za objavu naredbom `npx wrangler deploy`; nije potrebna ako se objavljuje kroz sučelje |
| `CUTOVER.md` | Postupak prelaska, korak po korak, s provjerama i povratkom |

## Preduvjeti

1. **Cloudflare račun ustanove** (besplatan plan je dovoljan).
2. **DNS domene `audio.hr` je na Cloudflareu.** Bez toga Cloudflare ne može slati e-poštu u ime domene. Ako selidba DNS-a kasni, vidi „Rezervni put" niže.
3. Netko tko čita `doktor@audio.hr` — mora jednom kliknuti potvrdnu poveznicu.

## Kako radi slanje

- Cloudflare Email Sending na besplatnom planu šalje **samo na potvrđene adrese** računa. Kontakt obrazac uvijek šalje na istu adresu ustanove, pa je to dovoljno. Slanje na potvrđene adrese je besplatno i bez mjesečne kvote.
- Pošiljatelj je adresa na vlastitoj domeni (`obrazac@audio.hr`). Sandučić s tom adresom ne mora postojati.
- „Odgovori" u pošti ide na adresu koju je posjetitelj upisao u obrazac.
- Uključivanje domene dodaje DNS zapise **samo na poddomenu `cf-bounce.audio.hr`** (MX, SPF, DKIM). **MX i SPF same domene se ne mijenjaju**, pa pošta `@audio.hr` nastavlja raditi kao dosad.
- DMARC: Cloudflare dodaje zapis `p=reject` **samo ako domena nema DMARC**. `audio.hr` ga ima (`p=none`), pa se ne dira. Na domeni bez DMARC-a to bi moglo zaustaviti postojeću poštu — prije uključivanja uvijek provjeriti.
- Usluga je u fazi **Beta** (stanje 12/2026.). Ako se pokaže nepouzdanom, isti Worker bez izmjene koda radi preko Brevoa.

## Zaštita od zlouporabe

- prihvaća samo zahtjeve s `Origin: https://audio.hr`
- **Turnstile** (Cloudflareova provjera „jeste li čovjek", bez slagalica; uključuje se tajnom `TURNSTILE_SECRET`)
- skriveno polje `_honey`, ograničenje 5 slanja u 10 minuta po IP adresi
- ograničenja duljine polja, provjera oblika e-mail adrese, uklanjanje novih redova iz jednorednih polja
- Worker ne sprema poruku i ništa ne zapisuje u dnevnik

## Postavke Workera

| Vrsta | Ime | Vrijednost |
|---|---|---|
| Vezivanje (Binding) „Send Email" | `EMAIL` | — |
| Varijabla | `ALLOW_ORIGIN` | `https://audio.hr` |
| Varijabla | `FROM_EMAIL` | `obrazac@audio.hr` |
| Varijabla | `TO_EMAIL` | `doktor@audio.hr` |
| Tajna (Secret) | `TURNSTILE_SECRET` | tajni ključ Turnstile widgeta |

Tajne se nikad ne upisuju u kod ni u repozitorij.

## Privatnost

- Cloudflare je američka tvrtka. Ugovor o obradi podataka (DPA) dio je uvjeta za sve planove; prijenos se temelji na okviru EU–SAD (DPF) i standardnim ugovornim klauzulama. To nije „obrada samo u EU", ali je pravno uređeno — za razliku od FormSubmita.
- **Email preview isključiti** (Email Service → domena): inače Cloudflare čuva sadržaj poslanih poruka oko 7 dana.
- Zapis o isporuci (bez sadržaja poruke) dostupan je do 30 dana. Zato naslov poruke ne sadrži ime ni tekst upita.
- Dnevnik Workera je isključen (`wrangler.toml`: `observability.enabled = false`); u sučelju provjeriti da je „Workers Logs" isključen.

## Rezervni put: Brevo

Ako DNS još nije na Cloudflareu, isti kod šalje preko Brevoa (Francuska): ne dodaje se vezivanje `EMAIL`, a postavlja se tajna `BREVO_API_KEY`. Worker tada radi na adresi `*.workers.dev` i ne traži selidbu DNS-a. Treba Brevo račun i potvrđen pošiljatelj; Brevo može tražiti DNS zapise za potvrdu domene (dodaju se u dogovoru s ustanovom, ne samoinicijativno).

## Što nije provjereno

Kod je provjeren lokalno, s lažnim odgovorima umjesto Cloudflarea. **Pravo slanje nije isprobano**, jer računa još nema. Oblik vezivanja `send_email` i poziv `env.EMAIL.send(...)` preuzeti su iz službenih uputa (prosinac 2026.); budući da je usluga u fazi Beta, pri postavljanju ih usporediti s aktualnim uputama:
https://developers.cloudflare.com/email-service/get-started/send-emails/
