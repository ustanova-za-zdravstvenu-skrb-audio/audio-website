# Prelazak kontakt obrasca na EU-relay — kontrolna lista

Sve je pripremljeno. Kad Worker postoji (vidi `README.md` u ovoj mapi), prelazak je **tri izmjene u kodu + test**.
Dok se ovo ne napravi, obrazac radi preko dosadašnjeg servisa i ništa se ne mijenja.

## Preduvjeti

- [ ] Worker je objavljen i ima `BREVO_API_KEY`, `SENDER_EMAIL`, `TO_EMAIL`, `ALLOW_ORIGIN=https://audio.hr`
- [ ] Pošiljatelj je potvrđen u Brevu
- [ ] Poznata je adresa Workera (`https://….workers.dev`)
- [ ] Ustanova je obaviještena da će stići jedna probna poruka

## 1. Adresa obrasca — `src/layouts/Base.astro`

Jedan redak na vrhu datoteke:

```js
const FORM_ENDPOINT = 'https://formsubmit.co/ajax/doktor@audio.hr';
```

zamijeniti adresom Workera:

```js
const FORM_ENDPOINT = 'https://audio-form.PRIMJER.workers.dev';
```

Sigurnosna politika (`connect-src`) i skripta obrasca čitaju tu vrijednost — ne treba ih posebno dirati.

## 2. Zaglavlja za Cloudflare Pages — `public/_headers`

U retku `Content-Security-Policy` zamijeniti `https://formsubmit.co` istom adresom Workera
(ta datoteka je statična i ne čita vrijednost iz koraka 1).

## 3. Pravila privatnosti — `src/pages/pravila-privatnosti.astro`

U odjeljku „Primatelji podataka i prijenos izvan EU-a" stavku **„Dostava poruka iz kontakt obrasca"** zamijeniti ovim tekstom:

```html
<li><strong>Dostava poruka iz kontakt obrasca</strong> — poruku ispunjenu u obrascu na našu e-poštu prosljeđuju pružatelji <strong>unutar Europske unije</strong>: <strong>Cloudflare</strong> (obrada zahtjeva na poslužiteljima u EU) i <strong>Brevo</strong> (Sendinblue SAS, Francuska — slanje e-pošte). S oba pružatelja primjenjuje se ugovor o obradi podataka. Poruke se kod njih ne pohranjuju radi drugih svrha.</li>
```

i obnoviti redak „Zadnje ažurirano".

> Tekst objaviti **tek kad je prelazak stvarno napravljen** — do tada vrijedi postojeći opis.
> Tvrdnju o ugovoru o obradi podataka ostaviti samo ako su DPA dokumenti Cloudflarea i Brevoa preuzeti i arhivirani.

## 4. Test nakon objave

- [ ] `npm run build` prolazi
- [ ] Na https://audio.hr poslati probni upit → poruka „Hvala! Vaša poruka je poslana"
- [ ] Poruka je stigla na e-poštu ustanove; „Odgovori" ide na adresu upisanu u obrazac
- [ ] U pregledniku nema greške sigurnosne politike (konzola)
- [ ] Namjerno pogrešna e-mail adresa → obrazac javlja grešku, ne „poslano"
- [ ] Upisati u `CHANGELOG.md`

## Povratak ako ne radi

Vratiti redak iz koraka 1 na staru adresu i objaviti. Dosadašnji servis ostaje aktivan dok se sam ne ugasi, pa je povratak trenutan.

## Nakon uspješnog prelaska

- Arhivirati DPA dokumente (Brevo: u računu; Cloudflare: Data Processing Addendum).
- Dopuniti evidenciju aktivnosti obrade (izvršitelji: Cloudflare, Brevo; nema prijenosa izvan EU-a za obrazac).
