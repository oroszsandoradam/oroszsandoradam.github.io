# Teológia útközben

Orosz Sándor Ádám tanulmányai és írásai – https://oroszsandoradam.github.io

Az oldalt a GitHub Pages építi (Jekyll), saját sablonokkal.

## Szerkezet

| Hely | Mi van benne |
|---|---|
| `_tanulmanyok/<nev>.md` | Egy tanulmány adatai (fejléc) és összefoglalója. Címe: `/tanulmanyok/<nev>/` |
| `_irasok/<nev>.md` | Egy írás (a tanulmánynál kötetlenebb formájú szöveg). Címe: `/irasok/<nev>/` |
| `_includes/<szoveg>.md` | A tanulmány / írás teljes szövege lábjegyzetekkel |
| `tanulmanyok/<nev>/cover.jpg`, `irasok/<nev>/cover.jpg` | Borítókép (800 px széles JPG) |
| `olvaso/<fajl>.html` | Az online olvasó oldala (csak egy háromsoros hivatkozás) |
| `kategoriak/<kategoria>.html` | Kategóriaoldal (Jog, Etika, Teológia, Módszertan) |
| `_layouts/`, `_includes/*.html`, `assets/` | Sablonok, stílus, betűtípusok |

## Új tanulmány felvétele

1. A teljes szöveg: `_includes/uj_tanulmany.md`
2. A borító: `tanulmanyok/uj-tanulmany/cover.jpg`
3. Az olvasó: `olvaso/uj_tanulmany.html`, tartalma:
   ```
   ---
   layout: olvaso
   ---
   ```
4. Az adatlap: `_tanulmanyok/uj-tanulmany.md`
   ```yaml
   ---
   title: "Cím"
   alcim: "Alcím"
   description: "Alcím"
   date: 2026-12-31
   kategoriak: [Jog]
   licenc: "CC BY-NC-SA 4.0"
   doi: 10.5281/zenodo.0000000
   szoveg: uj_tanulmany.md
   olvaso: /olvaso/uj_tanulmany.html
   borito: /tanulmanyok/uj-tanulmany/cover.jpg
   ---
   Ide jön az összefoglaló (Markdown).
   ```

A főoldal, a listák, a kategóriák, a tartalomjegyzék és a hírcsatorna (`/feed.xml`) maguktól frissülnek.

További mezők:
- `atdolgozas: true` – a PDF-gomb helyett „átdolgozás alatt” jelzés.
- `borito_fekvo: true` – fekvő borítókép.

Új kategóriához másold le az egyik `kategoriak/*.html` fájlt, és írd át benne a nevet, a sorrendet és a címet.

## Új írás felvétele

Ugyanígy, csak `_irasok/` alá, `kategoriak` nélkül, `olvasasi_ido: 5` (perc) mezővel. Rövid írásnál a szöveg közvetlenül az adatlap fejléce alá is írható (akkor nem kell `szoveg`, `doi`, `olvaso`).
