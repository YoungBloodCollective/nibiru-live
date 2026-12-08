# HANDOFF

Stare la 8 decembrie 2026, după faza 1 (fundația + harta utilă).

- Link public: https://lively-sand-0e86efa0f.5.azurestaticapps.net
- Repo: YoungBloodCollective/nibiru-live (privat). Push pe `main` = deploy (Azure Static Web Apps `nibiru-live`, resource group YBC, ~2 min).

## Ce e real

- **Geometria venue-ului:** 221 de clădiri, 159 de suprafețe (iarbă, alei, piațete, terase), 337 de copaci și 180 de locații, toate din harta publică nibiru.net/harta. Snapshot-ul e în `src/data/nibiru.json`, generat cu `scripts/nibiru-snapshot.mjs`. Coordonatele sunt GPS reale, proiectate în metri locali; coincid cu OpenStreetMap.
- **Fundalul:** marea, plaja, calea ferată, străzile și clădirile din Costinești vin din OpenStreetMap (`src/data/osm-local.json`).
- **Numele și descrierile locațiilor** sunt cele de pe harta Nibiru.

## Ce e demo

- **Evenimentul:** Galaxia Festival 2027, 15–17 iulie, ora demo 21:00. Ceasul pornește la 21:00 la încărcare și avansează în timp real (`src/data/lineup.ts`).
- **Programul:** 3 scene × 6 sloturi pe zi, cu artiști inventați. Main Stage e în Nibiru Arena (Scena 02), Center Stage e pe promenadă, iar Dome Stage e Nibiru Space Theater.
- **Cozile și aglomerația:** model demo în `src/state/crowd.ts`.
- **Gruparea pe categorii:** cele 12 categorii Nibiru sunt grupate în 10 categorii de pini. Lista de sponsori e făcută de mână, în `SPONSORS` din `src/data/venue.ts`.

## Ce merge

- Hartă 3D cu mod 2D animat, rotire 360°, zoom, deplasare și reset.
- Pini pe categorii, filtre, căutare fără diacritice (Explorează) și card pentru fiecare locație.
- Card de scenă cu „Acum” și „Urmează”, plus programul complet și favorite.
- Coadă estimată pe card, cu sugestie de loc mai liber.
- Fallback fără WebGL: listă de locații în loc de hartă.

## Ce lipsește (următorii pași, din spec)

1. Planul: remindere, comenzi, stampile, salvate în `localStorage` (`nibiru-live:v1`).
2. Sponsor: check-in, roata cu 6 segmente, codul `NIBIRU-XXXX`.
3. Food: meniu, precomandă, ora de ridicare.
4. Activități și clasament.
5. Tickerul „Acum” cu 3 sugestii și bara de jos Hartă / Acum / Plan.
6. Deep links (`#/poi/<id>`, `#/plan`, `#/now`).
7. Insights și About.
8. Layout pe 3 coloane pentru desktop.
9. Poster de fallback, video de backup, QR către link.

## Abateri de la spec (de confirmat cu Vlad)

- **Stack:** React 19, React Three Fiber, three 0.187, Vite 8 și npm, în loc de React 18, Three.js 0.174 cu clasa `MapWorld`, Vite 6 și pnpm. Motorul vine din BP Map și e deja optimizat pe telefoane.
- **Camera** e în perspectivă, nu ortografică.
- **Categoriile:** 10 categorii de pini în stilul hărții Nibiru, în loc de cele 5 din §7.7.
- **Datele** stau în `src/data`, ca import, nu în `public/data`.
- **§2.1 din spec se contrazice** (copiere de asset-uri și cod Nibiru). Am preluat doar date: geometrie, nume, descrieri. Nu am preluat cod, mesh-uri, texturi sau logouri.
- **Iconițele aplicației** (`public/icons`) sunt încă cele din BP Map.

## Cum rulezi

```bash
npm install
npm run dev
npm run build
```
