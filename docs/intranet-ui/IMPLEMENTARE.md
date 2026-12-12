# Instrucțiuni de implementare

_Cum ajunge mock-ul din `docs/intranet-ui/mock/` un prototip care merge cap-coadă în `nibiru-live`._

Scopul: să putem parcurge tot firul demo-ului pe un telefon și un laptop, cu interacțiune reală între ele. Nu e producție.

Legăturile cu codul de mai jos vin din citirea repo-ului la 12 decembrie (`HANDOFF.md`, `src/state`, `src/ui`, `src/present`). Nu am rulat aplicația, deci tratează-le ca puncte de pornire, nu ca fapte verificate.

## Înainte de orice

- **Lucrează pe o ramură.** Push pe `main` face deploy.
- **Mock-ul e referința vizuală.** Stările sunt cele din `mock/screens.js`; fiecare trebuie să existe și în prototip.
- **Textele sunt deja în două limbi.** În `mock/user.js` și `mock/admin.js` fiecare text e `t('română', 'engleză')`. Scoate-le de acolo.

## 1. Stilul: cum aduci kitul în aplicație

Aplicația folosește CSS simplu (`src/styles.css`, variabile `--bg`, `--neon`, fontul Anton pentru titluri). Kitul e scris pentru shadcn/ui + Tailwind v4, cu Inter peste tot. Rozul e același: `--neon` și `brand` sunt amândouă `#ffa0d1`.

Recomandare: adaugă Tailwind v4 doar pentru ecranele noi, fără să atingi stilurile existente.

1. Instalează `tailwindcss` și `@tailwindcss/vite` și pune pluginul în `vite.config.ts`.
2. Fă un fișier nou, de exemplu `src/intranet/theme.css`, pornind de la `handoff/kit/theme/globals.css`:
   - în loc de `@import "tailwindcss"` importă doar tema și utilitarele (`tailwindcss/theme` și `tailwindcss/utilities`), ca resetul Tailwind să nu strice restul aplicației;
   - scoate blocul `@layer base` (regulile pe `*` și `body`) și pune-le pe rădăcina ecranelor noi;
   - fonturile: `@fontsource-variable/inter` e deja în proiect; adaugă greutatea 900 dacă lipsește și Geist Mono pentru codurile de pe admin.
3. Pune `data-theme="dark"` pe rădăcina fiecărui ecran user și `data-theme="light"` pe rădăcina adminului. Varianta `dark:` din Tailwind urmează atributul, nu clasa `.dark`.
4. Transcrie marcajul din mock în componente React, cu clasele neschimbate. Funcțiile din `mock/kit.js` (`btn`, `offerCard`, `fieldCard`, `banner`, `segmented`, `tabBar`, `statCard`, `funnelRow`, `barChart`, `adminShell`) sunt deja împărțite pe componente; fiecare devine un fișier `.tsx`.
5. Pictograme: `lucide-react`, cu numele din mock (`data-lucide="..."`).

Ce nu am verificat: `globals.css` nu a rulat încă într-un proiect real cu Tailwind compilat. Mock-ul folosește Tailwind din browser. Primul pas e un Button în ambele teme, comparat cu `handoff/kit/components/Button/preview.html`.

Sursa valorilor e `handoff/kit/tokens.json`. Nu scrie culori sau mărimi de mână.

## 2. Navigația

`Tab` din `src/state/store.ts` are acum `map | now | plan | program | gasca`, iar `src/ui/BottomNav.tsx` arată Hartă, Acum, Plan, Gașca. Mock-ul are Acasă, Gașcă, Hartă, Profil.

Pentru prototip, cel mai scurt drum:

- adaugă `home` și `profile` în `Tab`;
- pune ecranele noi într-un folder separat (`src/intranet/`), ca panouri, la fel ca `GascaPanel`;
- lasă Acum, Plan și Program cum sunt, ascunse din bara de jos cât rulează demo-ul intranetului (de exemplu cu `?intranet`).

Bara de jos nouă e `tabBar()` din `mock/kit.js`: fila activă e o pastilă roz cu etichetă, celelalte sunt doar pictograme.

## 3. Ecran cu ecran

### U1 · Intrare și acord
Ecran nou, afișat la prima deschidere a filei Gașcă.
- „Pornește locația” cheamă `startTracking()` din `src/state/location.ts`; la următoarele deschideri, `resumeTrackingIfAllowed()` decide dacă ecranul mai apare.
- „Nu acum” duce în starea „Refuzat”: omul primește doar oferte generice, fără gașcă pe zone și fără stele. Ține asta într-un câmp din store (de exemplu `consent: 'yes' | 'no' | null`), salvat în `localStorage`.
- Ilustrația cu căști e SVG, în `helmets()` din `mock/kit.js`.

### U2 · Fă-ți gașca
Există deja: `Setup()` din `src/ui/GascaPanel.tsx` (poreclă, culoare, „Fă o gașcă” și „Am un cod” cu cod de 8 caractere) și `applySquad()` din `src/state/mesh.ts`.

Ce se schimbă față de ce e acum:
- **Acțiunea principală e intrarea**: un câmp cu numele găștii și un buton de cameră care citește codul QR al găștii.
- **Gașca nouă** e butonul „Nouă” din dreapta sus: deschide un popup cu numele, apoi arată codul QR.
- **Numele găștii e nou.** Acum gașca are doar cod. De hotărât cum circulă numele: cel mai simplu, QR-ul poartă și codul, și numele, iar numele se retrimite în mesajele de profil.
- **Intrarea după nume, fără QR**, nu are cum să meargă doar prin mesh dacă gașca nu e în raza telefonului. Pentru prototip, propun ca numele scris să fie de fapt codul, sau ca intrarea după nume să meargă doar când un membru e aproape. E o decizie de luat împreună.
- **Codul QR**: `qrcode-generator` e deja în `devDependencies` (folosit de `scripts/make-qr.mjs`); mută-l în `dependencies`. Pentru citire trebuie o bibliotecă de scanare sau un plugin Capacitor.
- **Pagina găștii** (stările „doar tu” și „cu oameni”): lista vine din `useSquad`. „Nou” e un om intrat în ultimele minute. „În așteptare” e un om adăugat după bilet care n-a deschis încă aplicația; depinde de serviciul de bilete, deci în prototip e simulat.
- **Adăugarea după codul sau poza biletului** cere un serviciu care știe biletele. În prototip rămâne simulată: un cod bun cunoscut și starea „Cod greșit” pentru restul.

### U3 · Gașca pe zone
`useSquad` din `src/state/squad.ts` are deja prietenii, cu `pos`, `ts`, `color` și `nick`.
- **Zona**: `Friend.pos` e un punct exact. Pe ecran se arată doar zona. Calculează zona din poziție (`nearestPlace()` din `src/data/venue.ts` e un început; mai sigur e un set mic de poligoane pentru Arenă, Berărie, Promenadă, The Fool) și nu afișa niciodată coordonatele.
- **„acum X min”** vine din `Friend.ts`.
- **Mod incognito**: comutator, oprit implicit. Pornit înseamnă că telefonul nu-și mai trimite poziția; restul găștii te vede la „Fără zonă”, cu „în mod incognito”. Trimiterea poziției e în `src/state/location.ts` și `src/state/mesh.ts`.
- **Vederea Hartă**: în mock e harta neutră din `map-data.js`. În aplicație poți folosi modul 2D al `MapScene` cu o paletă neutră, sau SVG-ul din mock (`venueMap()` din `mock/kit.js`), care e mult mai ușor.
- **Atingerea unui prieten** deschide chatul unu-la-unu cu el.

### U4 · Chat
Există deja în `GascaPanel.tsx`: mesaje, răspunsuri rapide (`QUICK`), `sendChat()`, mesaje vocale (`src/state/voice.ts`, `sendVoice()`).

Ce se schimbă:
- **Ecran propriu**, deschis din Gașca, cu titlul = numele găștii.
- **Culoare pe persoană**: `ChatMsg.color` și `Friend.color` există; pune culoarea pe nume și pe avatar.
- **Stările mesajului**: trimis, livrat, citit, în așteptare, eșuat. Mesh-ul e de tip flooding, fără confirmări. „Livrat” și „citit” cer mesaje noi de confirmare; „în așteptare” e când nu există niciun vecin conectat; „eșuat” apare după un timp fără nicio legătură. Dacă e prea mult pentru prototip, păstrează trimis și în așteptare și spune-ne.
- **Unu-la-unu**: mesajele găștii sunt criptate cu cheia găștii, deci un mesaj privat ar fi citit de toată gașca. Pentru prototip poate fi doar un filtru de afișare; pentru real trebuie cheie pe pereche.
- **Durata mesajului vocal**: brieful spune cel mult 30 s, codul are `MAX_MS = 10_000`, ca să încapă în rețea. De hotărât; mock-ul scrie 30 s doar în eticheta butonului.

### U5 · Ofertă primită
Nou. E miezul demo-ului.
- **Cardul din Acasă**: `offerCard()` din `mock/kit.js`. Restul paginii Acasă (carusel de afișe, carduri de acțiune) e compus din tiparele kitului și poate rămâne static.
- **Pagina ofertei**: propoziția cu mecanica, cei trei pași, cele două cifre (cât stai, ce primești), bucata de hartă și butonul. Bucata de hartă e `venueMap({ focus: 'padel', highlight: true })`: totul gri, doar locul ofertei roz.
- **Livrarea ofertei** de la admin la telefon: vezi secțiunea 4.
- **Verificarea vizitei**, fără scanare: telefonul știe poziția (`src/state/location.ts`) și conturul locului (`ring` din `nibiru.json`; terenurile de padel sunt `nib-146` și `nib-147`). Când omul stă în contur minutele cerute de ofertă, vizita e verificată. Pentru demo, pune un multiplicator de timp, ca 20 de minute să treacă în câteva secunde, și folosește `moveMeTo()` ca să muți omul la stand.
- **Stările**: expirată (a trecut durata), buget terminat (adminul a rămas fără stele), deja folosită (o ofertă se folosește o dată), oferte oprite (comutatorul din Profil), generică (pentru cine a refuzat locația: fără zonă, fără stele).

### U6 · Profil și stele
Nou. Avatar și nume, soldul de stele, butonul „Unde le cheltui”, vizitele verificate, setări (Oferte de la branduri, Mod incognito, Limbă).
- Stelele și vizitele stau în store, lângă `rewards`; salvate în `localStorage`.
- Comutatorul „Oferte de la branduri” e cel care duce U5 în starea „Oferte oprite”.
- „Unde le cheltui” nu are încă pagină.

### A1–A3 · Adminul
`src/present/Presentation.tsx` are deja un „Dashboard sponsor” și panoul de organizator, alimentate prin `src/state/bus.ts`. Adminul nou e o pagină separată (de exemplu `/?admin`), cu `adminShell()` din mock: bară laterală, bară de sus, zonă de lucru.

- **A1 · Live**: oameni în zonă acum, vizite verificate azi, vizitatori unici, timp mediu. În prototip, „în zonă acum” poate veni din `src/state/crowd.ts` plus telefoanele reale conectate; vizitele verificate vin din evenimentele de la telefoane.
- **A2 · Ofertă nouă**: formularul din `mock/admin.js`. Public (Zona mea, Zona vecină, Retargetare, Toată lumea), demografic (sex, vârstă), text, stele, minute, durată. Confirmarea stă în pagină, nu într-o fereastră peste ea. Costul maxim = câți o primesc × stele.
- **A3 · Rezultat**: pâlnia Primită → Au venit → Conversii, bugetul cheltuit, vizitele din 5 în 5 minute, tabelul cu ofertele zilei.

Două reguli de ținut în cod, nu doar în interfață:
- adminul primește doar totaluri, niciodată o listă de oameni;
- sub pragul minim, cifra nu se trimite deloc către admin (nu doar se ascunde).

Filtrul demografic are nevoie de sex și vârstă pentru fiecare om. De unde vin e deschis; în prototip pot fi atribuite la întâmplare telefoanelor simulate.

## 4. Cum vorbesc adminul și telefonul

Acum există două căi:
- `src/state/bus.ts`: `BroadcastChannel`, doar în același browser. Merge pentru modul de prezentare (telefon în iframe, admin alături).
- mesh-ul (`src/mesh/`, `sendAnnouncement()`): între telefoane reale, fără internet.

Pentru firul demo-ului trebuie mesaje noi. Propunere:

| Mesaj | De la → la | Conține |
|---|---|---|
| `offer` | admin → telefoane | id, brand, text, stele, minute, durată, public, locul (`poiId`) |
| `offer_received` | telefon → admin | id-ul ofertei |
| `visit_verified` | telefon → admin | id-ul ofertei, minutele stătute |
| `conversion` | telefon → admin | id-ul ofertei (simulată în demo) |
| `offers_off` | telefon → admin | nimic în plus; scade publicul |

Adaugă-le în `BusMsg` pentru demo-ul din același browser. Pentru telefoane reale, `offer` poate merge ca anunț public prin mesh, iar răspunsurile ca mesaje publice fără identitate: doar id-ul ofertei și tipul evenimentului. Adminul le numără; nu trebuie să știe de la cine vin.

Stările „fără rețea” și „se trimite când revii” de pe user: ține o coadă locală de mesaje netrimise și golește-o la reconectare. Mesh-ul păstrează deja ultimele mesaje și le dă mai departe la conectare.

## 5. Ordinea de lucru propusă

1. Tailwind și tema, cu Button în ambele teme.
2. Bara de jos nouă și cele patru file, cu ecrane goale.
3. U5 și A2 împreună, pe `BroadcastChannel`: adminul trimite, cardul apare în Acasă.
4. Verificarea vizitei și stelele (U5, U6), apoi A3.
5. A1.
6. Gașca: U2, U3, U4, peste ce există.
7. U1 și stările de rețea.
8. Telefoane reale prin mesh.

După pasul 4, firul demo-ului se poate arăta cap-coadă într-un singur browser.

## 6. De hotărât împreună

- Cum circulă numele găștii și cum intri într-o gașcă doar după nume.
- Mesaje vocale de 10 s (cum e în cod) sau de 30 s (cum e în brief).
- Cât din stările de mesaj (livrat, citit, eșuat) intră în prototip.
- Mesaje unu-la-unu: filtru de afișare sau cheie pe pereche.
- De unde vin sexul și vârsta.
- Pragul sub care adminul nu primește cifra.

## 7. Harta neutră

`mock/map-data.js` e generat din `src/data/nibiru.json`:

```bash
python3 docs/intranet-ui/tools/build_map.py src/data/nibiru.json docs/intranet-ui/mock/map-data.js
```

Păstrează conturul incintei, aleile, piațetele, iarba și clădirile din incintă; lasă deoparte copacii, sferele și tot ce e în afară. Rotește harta cu circa 20°, ca incinta să stea dreaptă. Dacă se schimbă `nibiru.json`, rulează-l din nou.
