# Folkfestival Ham — folkfestivalham.be

Wolfpakket-site (SUS Consult) voor **Folkfestival Ham**, georganiseerd door **The Celtic Art Gallery vzw**, Genebosstraat 4, 3945 Genebos.
Vervangt de oude WordPress/Elementor-site. Gewone statische HTML, geen framework.

## Pagina's

| Adres | Inhoud |
|---|---|
| `/` | Home: "Bedankt! Tot volgend jaar", drie blokken, fotogalerij (+ link naar alle foto's op Facebook) |
| `/over-ons/` | Duurzaamheid, meewerken |
| `/praktisch/` | Route, camping, overnachten (logies-logo's), FAQ (`/praktisch/#faq`) |
| `/vrijwilligers/` | Oproep vrijwilligers, mail naar medewerkers@folkfestivalham.be (oud adres /medewerkers/ stuurt door) |
| `/tickets/` | Ecwid-winkel (tickets) |
| `/vrijdag/`, `/zaterdag/`, `/zondag/` | Dagprogramma — alleen in festivalmodus |
| `/voorwaarden/`, `/privacy/` | Overgenomen van de oude site (nodig voor de ticketverkoop) |
| `/404.html` | Eigen foutpagina |

## Opbouw en stijl (redesign, tak `redesign`)

- **Affiche-stijl** (laatste blok in `style.css`): de site volgt de festivalaffiche. Overal de groene textuur, **zwarte vette letters op groen**, weinig wit. Kaarten zijn licht doorschijnend wit. Knoppen hebben een patroon afgestemd op de achtergrond (dec 2026): op wit of foto het groene patroon met zwarte tekst, op groen (kop, groene secties, groene kaders) het roestpatroon met witte tekst, zwart = gewone knoppen. Geen eigen muiscursor meer (dec 2026). Secties wisselen af: wit, groen, wit, groen (eerste sectie na titel of foto is wit). Partners in een witte strook boven de footer.

- **Kop:** één balk op de groene textuur die blijft plakken (witte menutekst, actieve pagina donkergroen): logo links, menu (Home · Festival · Over ons · Praktisch · Vrijwilligers; Festival enkel in festivalmodus). Geen evenementen meer buiten het festival; de Whiskytasting wordt enkel via de Ecwid-link verkocht, groene **Tickets**-knop rechts. Op computer staat het menu in de balk; op gsm een menuknop met schuifmenu vanaf rechts.
- **Elke pagina:** titel op een foto met donkere filter (per pagina een eigen foto, `TITELFOTO` in `tools/build.py`, of `titelfoto: naam` bovenaan een pagina) → inhoud → zonnebloem-band met oproep → footer.
- **Footer:** vlaggetjes (enkel hier), partners in een witte kaart, logo, "Tot in Genebos!", socials, contact, donkergroene onderbalk.
- **Eén kaartstijl:** wit, afgerond (14px), zachte schaduw; op witte secties een dun randje i.p.v. schaduw.
- **Foto's:** organische vormen (geschilderde look), geen schaduw of blok erachter.
- **Menu-indicator:** klein mannetje uit het logo vóór het actieve menu-item (`assets/img/mannetje.webp`).
- **Line-up (homepage, festivalmodus):** timetable zoals een agenda: per dag een kolom met twee banen (Grote tent: groen patroon, zwarte tekst; Bal tent: warm oker `#E8A33D`, zwarte tekst (dec 2026, was roestkleur)), blokken op hun uur. Duur = tot het volgende optreden (max 1u45), laatste 1u30; een vaste eindtijd kan met het veld `"eind": "21u00"` per artiest in `data/programma.json`. Op gsm één dag tegelijk met dagknoppen. Knop "Druk de line-up af": één liggende A4 met enkel de tabel (drie dagen naast elkaar) (afdrukopmaak onderaan `style.css`).
- **Knoppen:** pilvorm. `btn-groen` = tickets/hoofdactie (witte tekst), `btn-zwart` = gewone actie, `btn-licht` = op foto.
- **Kleurenschema "Mannetje"** (afgeleid van het logo-mannetje en de groene achtergrond; variabelen bovenaan `style.css`): groen `#A2CD4F` (textuur) · donkergroen `#4A7A1F` (knoppen, menu, witte tekst) · rood `#CA4B22` (pilletje op de affiche: Tickets, Bal tent) · blauw `#1A67A9` (broek: Grote tent, links) · bruin `#AB6848` (haar: kleine kopjes) · crème `#FAF1E7` (lichte secties) · zwart · wit.
- **Letterschaal:** 7 maten (`--fs-hero` … `--fs-mini`). Altijd een van die maten gebruiken.

## Festivalmodus (de schakelaar)

**Preview-schakelaar (enkel tak `redesign`):** met `"preview_schakelaar": true` in `data/instellingen.json` bouwt de site beide versies en staat er bovenaan een zwarte balk **FESTIVAL MODE ON/OFF** om te wisselen (de keuze wordt onthouden in de browser). Op de tak `main` wordt die balk altijd uitgeschakeld, ook als de instelling er staat. Voor livegang: instelling weghalen of op `false`.

In `data/instellingen.json`:

```json
{ "festivalmodus": true, "datum_festival": "14 - 15 - 16 augustus 2026" }
```

- **Aan** (`true`): hero met een mozaïek van alle artiestfoto's als achtergrond en één traag lint met namen en ronde foto's onderaan (pauzeert bij hover), homepage met de line-up per dag — line-up en blokkenschema in één (`pages/home-festival.html`), menu-item "Festival", en de dagpagina's `/vrijdag/`, `/zaterdag/`, `/zondag/`.
- **Uit** (`false`): homepage "Bedankt! Tot volgend jaar" met de drie blokken en de fotogalerij (`pages/home.html`). Dagpagina's bestaan dan niet: `/vrijdag/` enz. sturen naar de homepage, staan niet in de sitemap, er linkt niets naartoe en `robots.txt` verbiedt ze voor zoekmachines.
- Daarna `python3 tools/build.py`, committen en pushen. Of vraag Claude: "zet festivalmodus aan/uit".

**Programma** staat in `data/programma.json`: per dag de artiesten met naam, vlag, tijd, `bal` (true = label "Bal tent", false = "Grote tent"), website, YouTube-code, foto en tekst. Foto's in `public/assets/img/artiesten/` (16:9). Video's laden pas na een klik (youtube-nocookie), dus geen cookiebanner nodig.

## Foto's

- Recente festivalfoto's staan in `public/assets/img/2026/` (© Jeroen De Bie, credit in de footer en onder de galerij).
- Galerij op de homepage: lijst `GALERIJ` in `tools/build.py` (bestandsnaam, alt-tekst, vorm `breed`/`hoog`/leeg). Klik = foto groot.

## Hoe aanpassen

- Teksten staan in `pages/*.html`. Header, menu, sponsors en footer staan in `tools/build.py`.
- Na een wijziging: `python3 tools/build.py` — dat schrijft alles in `public/`. **Commit `public/` mee**; Cloudflare bouwt zelf niets.
- Festivaldatum in de header: `DATUM_FESTIVAL` bovenaan `tools/build.py`.
- Sponsors: lijst `SPONSORS` in `tools/build.py`, logo's in `public/assets/img/sponsors/`.
- Push naar `main` = automatisch live na 2–4 minuten.

## Onderdelen

- **Tickets: Ecwid** (winkel-ID `68281592`). Producten, prijzen en bestellingen beheer je in het Ecwid-dashboard, niet hier. Ecwid toont zelf een cookiemelding.
- **Uitgelichte producten staan niet op de winkelhome** (CSS-regel in `style.css`): events zoals de whiskywandeling zijn enkel bereikbaar via hun rechtstreekse link.
- **Whiskytasting staat niet in het categorie-overzicht** (CSS-regel in `style.css`, categorie 142997555). Verkoop gebeurt via de directe link uit Ecwid zelf. Weer tonen in het overzicht: de CSS-regel weghalen.
- **Nette winkeladressen:** Ecwid gebruikt adressen als `/tickets/Festival-c126605753` en `/tickets/...-p873204132` (ook de terugkeer na betaling). `_redirects` toont voor alles onder `/tickets/` de winkelpagina; Ecwid leest zelf het adres.
- **Sitemap met winkelpagina's:** `node tools/ecwid-paginas.js` leest alle categorieën en producten van de live winkel naar `data/ecwid-paginas.json`; `build.py` zet ze in de sitemap. Opnieuw draaien na nieuwe producten in Ecwid (of vraag Claude: "werk de sitemap bij").
- **Doorverwijzingen** (oude winkel-adressen, dagpagina's buiten festivalmodus) worden door `tools/build.py` in `public/_redirects` geschreven — niet met de hand aanpassen.
- **Lettertypes** (Jost, Roboto) staan lokaal in `public/assets/fonts/` — geen Google Fonts.
- **Google Maps** is ingesloten op `/praktisch/` (gewone embed, geen API-sleutel nodig).
- **Geen** meetcodes, Google Tag Manager of Facebook-pixel.
- Geen formulieren, geen database, geen variabelen in Cloudflare.

## Wat staat waar

| Wat | Waar | Login |
|---|---|---|
| Code | github.com/susconsult/ffh-site | GitHub susconsult |
| Hosting | Cloudflare Worker `ffh-site` (ffh-site.pieter-2d7.workers.dev) | pieter@susconsult.be |
| Tickets | Ecwid, winkel 68281592 | (nog noteren) |
| Domein / DNS | folkfestivalham.be — staat al achter Cloudflare, account nog na te kijken | (nog noteren) |
| E-mail | info@ en medewerkers@folkfestivalham.be | (nog noteren) |

## Bron oude site

`bron-oude-site/` bevat de gescrapete teksten van de WordPress-site (incl. Media/foto's 2018–2023 en "Hoeveelheden en weetjes"). Niet gepubliceerd; alleen ter referentie.

## Open punten

- [ ] Domein aan de Worker hangen (en `www` doorverwijzen) — eerst nakijken in welk Cloudflare-account het domein zit en waar de mail loopt.
- [ ] In Ecwid de winkel-URL op `https://folkfestivalham.be/tickets/` laten staan (links in bevestigingsmails).
- [ ] Nieuwsbrief: het oude formulier bewaarde inschrijvingen in WordPress. Beslissen: weg laten, of opnieuw (bv. naar een Google Sheet). Nu staat er een "volg ons"-band.
- [ ] Oude nieuwsbrief-inschrijvingen uit WordPress exporteren vóór WordPress weggaat.
- [ ] Line-up en datum 2027 zodra gekend.

## Credit SUS Consult (19/11/2026)

In de voettekst staat "Made with ♥ by SUS Consult" met het geanimeerde logo uit de mailhandtekening (= susconsult.gif van het DVHP-portaal, omgezet naar WebP met doorzichtige achtergrond: `sus-credit.webp` zwart, `sus-credit-wit.webp` wit) (in een lus; staat stil bij "beweging beperken"). Stijl in `public/sus-credit.css` (zelfde bestand op alle sites van SUS Consult), link naar https://susconsult.be/.

## Festival-hero: wazige achtergrond
De donkere, vervaagde achtergrond achter de fotomuur komt uit de bandfotos zelf. Na een nieuwe line-up: `python3 tools/maak_waas.py data/programma.json` (vult ook strookfotos met zwarte balken op met een vervaagde uitvergroting).
