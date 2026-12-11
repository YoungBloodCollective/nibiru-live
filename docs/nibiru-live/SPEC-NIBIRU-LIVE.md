# NIBIRU LIVE

## Specificație de produs și implementare

## Rezumat într-un minut

- Construim **Nibiru Live**, un strat de interacțiune peste harta publică Nibiru.

- Hero flow: **scene + sponsori**. Food și activitățile sunt secundare.

- Harta este o dioramă 3D stilizată, cu mod 2D, 60+ POI-uri, filtre, căutare și carduri.

- Fără backend. Date demo, stare în `localStorage`, cod modular pentru integrare.

- Livrabil: link public, demo de 3 minute, video de backup, `HANDOFF.md`.

## Cuprins

1. Cum se folosește acest document

1. Context

1. Decizii fixate

1. Produsul

1. Scope

1. Demo-ul de 3 minute

1. Informația și navigația

1. Harta

1. Interacțiunea

1. UI

1. Date

1. Arhitectură tehnică

1. Plan de execuție

1. Riscuri și fallback

1. Decizii deschise

1. Livrabile

1. Anexe

1. Definiția de "gata"

---

## 0. Cum se folosește acest document

Acesta este documentul de predare pentru threadul de implementare. Se citește integral înainte de prima linie de cod.

Reguli de lucru:

1. Se creează un proiect nou în `nibiru-live/`. Nu se modifică proiectul `gloria-glod/`.

1. Se respectă deciziile din secțiunea 2. Dacă o decizie blochează o implementare, se propune o alternativă, nu se schimbă tacit.

1. Se începe cu faza 1 din secțiunea 12. Nu se începe cu UI-ul înainte ca harta să afișeze corect POI-urile.

1. Se deployează public în prima zi. Un link care merge pe telefon valorează mai mult decât o funcție neterminată.

1. Se testează pe telefon real. DevTools nu este suficient.

1. Se păstrează un `HANDOFF.md` la zi cu ce este demo, ce este real și ce lipsește.

Fraza care rezumă tot proiectul:

> Nibiru Live este harta care îți spune ce să faci acum: ce scenă urmează, cât stai la coadă, ce provocare ai la sponsori și ce ai adăugat în planul tău.

---

## 1. Context

### 1.1 Ce există deja

Nibiru are o hartă publică la `https://nibiru.net/harta`. Harta este construită cu Three.js, are mod 3D și 2D, filtre pe categorii, pin-uri, carduri și o listă de locații. În spate există un set de POI-uri cu nume, categorie, coordonate, logo și alte metadate.

Harta este bună ca hartă. Ce nu face acum, sau face limitat:

- nu îți spune ce se întâmplă în următoarele 30-60 de minute;

- nu îți arată coada reală la food;

- nu îți dă o provocare la sponsor;

- nu îți construiește un plan personal pentru festival;

- nu măsoară interacțiunea dintre vizitator și stand.

### 1.2 Ce ni se dă la hackathon

- Nu primim repo, API documentat, assets sau reguli.

- Organizatorii vor idei și dinamică.

- Utilizarea este necomercială, pentru un prototip de hackathon.

### 1.3 Poziționare

Nu reconstruim harta Nibiru ca exercițiu de copiere. Construim un strat de produs peste ea:

- aceeași hartă, aceleași categorii, același limbaj vizual;

- un motor nou de interacțiune;

- date demo acolo unde nu există date reale;

- o cale clară de integrare în harta existentă.

La demo, mesajul este: "Nu vă cerem să schimbați harta. Vă arătăm ce poate face harta voastră."

---

## 2. Decizii fixate

Acestea sunt deciziile de bază. Se pot schimba doar cu acordul explicit al lui Vlad.

| Decizie | Valoare |
| --- | --- |
| Nume de lucru | **Nibiru Live** |
| Tagline | **Harta care îți spune ce să faci acum.** |
| Public țintă | Vizitatori la festival, 18-35 ani, majoritar mobil |
| Hero flow | **Scene + sponsori** |
| Flow secundar | Food |
| Bonus | Activități și leaderboard |
| Platformă | Web mobile-first, fără app nativă |
| Limbă | Română |
| Stack | Vite + React + TypeScript + Three.js |
| Backend | Niciunul. Date demo și localStorage |
| Hartă | Dioramă 3D stilizată, cu mod 2D |
| Date | Snapshot public Nibiru + date demo |
| Event demo | Galaxia Festival 2027 |
| Ora demo | 21:00, ora României |
| Deploy | URL public HTTPS, static |
| Design | Dark, neon, inspirat de Nibiru, nu copie de asset-uri |

### 2.1 Ce înseamnă "copy" în acest proiect

Se copiază:

- gramatica de interacțiune: 3D/2D, orbit, zoom, pan, pin-uri, filtre, carduri;

- limbajul vizual: dark navy, neon, pin-uri rotunde, panouri glass;

- structura de date: POI cu categorie, coordonate, logo, program.

- codul sursă Nibiru (cat se poate din site-ul public, ca avem ok)

- mesh-urile, texturile sau ilustrațiile lor;

- asset-urile de brand.



---

## 3. Produsul

### 3.1 Problema

Un festival mare are peste 100 de puncte de interes. Vizitatorul are trei întrebări în fiecare moment:

1. Ce se întâmplă acum?

1. Cât durează până ajung sau până primesc ceva?

1. Ce fac în următoarele 30 de minute?

Harta actuală răspunde la "unde este?". Nu răspunde la "ce fac acum?".

### 3.2 Insight-ul

Vizitatorul nu are nevoie de încă o listă. Are nevoie de o decizie.

Harta trebuie să devină un panou de acțiune:

- o scenă care începe în 20 de minute;

- o coadă de 15 minute la food;

- o provocare la un sponsor care dă o recompensă;

- un loc unde poți intra imediat.

### 3.3 Soluția

Un singur motor de interacțiune, patru tipuri de POI:

| Tip | Întrebarea la care răspunde | Acțiunea | Valoarea |
| --- | --- | --- | --- |
| Scenă | Ce cântă acum și ce urmează? | Reminder | Audiență mai mare, mai puțin FOMO |
| Sponsor | Ce pot câștiga aici? | Check-in, provocare, stampilă | Lead, timp petrecut, reducere |
| Food | Cât stau la coadă? | Meniu, precomandă | Mai puțină aglomerație, vânzări |
| Activitate | Pot intra acum? | Join, scor, leaderboard | Participare, distracție |

### 3.4 Utilizatori

**Vizitatorul**

- vrea să prindă artiștii preferați;

- nu vrea să stea la coadă;

- vrea să descopere lucruri fără să citească un PDF;

- are telefonul în mână, cu 30-50% baterie.

**Sponsorul**

- a plătit pentru un stand;

- vrea să știe câți oameni au interacționat;

- vrea lead-uri, nu doar impresii;

- vrea o activare simplă, fără app nouă.

**Food vendor-ul**

- vrea comenzi predictibile;

- vrea să evite vârfurile;

- vrea să vândă mai mult fără să angajeze mai mult.

**Organizatorul**

- vrea mai puțină aglomerație;

- vrea date despre flux;

- vrea să ofere un motiv să folosească harta oficială.

### 3.5 Promisiunea

**Pentru vizitator:** "În 10 secunde știi ce faci în următoarele 30 de minute."

**Pentru sponsor:** "Nu doar vizibilitate. Interacțiune măsurabilă."

**Pentru Nibiru:** "Harta devine produsul, nu doar un director."

### 3.6 Metrici de succes pentru hackathon

- Demo-ul de 3 minute se termină fără crash.

- Toate cele patru tipuri de POI sunt atinse în demo.

- Un jurat înțelege propunerea în primele 30 de secunde.

- Harta arată bine pe un telefon de 390x844.

- Prototipul rulează pe un iPhone de generație medie și pe un Android de generație medie.

- Codul este modular și poate fi integrat în harta existentă.

---

## 4. Scope

### 4.1 Must have

Acestea trebuie să funcționeze la demo. Dacă lipsesc, demo-ul nu are sens.

- Hartă 3D cu venue-ul, clădiri, alei, zone și POI-uri.

- Mod 3D și 2D.

- Orbit 360, zoom, pan, reset.

- Pin-uri pe categorii, cu iconițe și culori.

- Filtre pe categorii.

- Căutare după nume, fără diacritice.

- Card de POI cu status și CTA.

- Scenă: "Acum" și "Urmează", reminder.

- Sponsor: check-in, provocare, recompensă.

- Plan personal: remindere, comenzi, stampile.

- Feed "Acum" cu 3 sugestii.

- Layout mobile-first, fără overflow.

- Fallback pentru WebGL.

- Deploy public.

### 4.2 Should have

Acestea adaugă valoare, dar se pot tăia dacă timpul nu ajunge.

- Food: coadă estimată, meniu, precomandă demo.

- Activitate: join, scor, leaderboard.

- Deep links pentru POI-uri.

- Share nativ pentru cardul unui sponsor.

- Insights demo: număr de acțiuni, conversie.

- Time scrub pentru demo.

- Poster static generat din hartă.

- QR code către demo.

### 4.3 Won't have

Nu se construiesc în 4 zile. Dacă apar în discuție, se taie.

- Conturi reale, login, profil.

- Plăți, bilete, validare de coduri.

- Backend, baze de date, API live.

- Notificări push.

- AR, cameră, recunoaștere de imagini.

- Chat, social feed, comentarii.

- CMS pentru conținut.

- Toate cele 182 de POI-uri modelate 3D individual.

- Copie exactă a asset-urilor Nibiru.

- Aplicație nativă iOS/Android.

- Integrare reală cu casele de marcat.

- Multi-language.

### 4.4 Regula de tăiere

Dacă la 12 ore de hackathon hero flow-ul nu merge, se taie în ordinea:

1. Activități.

1. Insights.

1. Food precomandă.

1. Deep links.

1. Poster.

Nu se taie niciodată:

- harta;

- pin-urile;

- cardul de scenă;

- reminderul;

- cardul de sponsor;

- planul;

- deploy-ul.

---

## 5. Demo-ul de 3 minute

### 5.1 Scop

Demo-ul nu prezintă toate funcțiile. Prezintă o transformare:

> "Am intrat pe hartă ca un vizitator obosit. În 90 de secunde aveam un plan."

### 5.2 Fluxul

**0:00-0:20, deschidere**

Telefonul este în mână, pe verticală. Se deschide linkul public.

Ecranul arată:

- harta 3D a venue-ului, în amurg;

- pin-uri colorate pe categorii;

- ticker "Acum la Nibiru" cu 3 sugestii;

- buton "Plan" în colț.

Vlad spune:

> "Nibiru are 182 de locații pe hartă. Vizitatorul are însă o singură întrebare: ce fac acum? Am construit un strat peste harta voastră care răspunde la asta."

**0:20-0:50, scena**

Tap pe Main Stage.

Cardul arată:

- "Acum: Artist Demo, până la 22:00";

- "Urmează: Artist Demo 2, la 22:15";

- buton "Pune reminder".

Tap pe "Pune reminder". Toast: "Reminder setat pentru 22:15."

Vlad spune:

> "Nu mai pierzi intrarea. Harta știe ce se întâmplă pe scenă și îți pune reminder."

**0:50-1:30, sponsorul**

Tap pe un sponsor.

Cardul arată:

- "Provocare: învârte roata";

- "Check-in la stand";

- recompensă posibilă: "10% reducere".

Tap pe "Începe provocarea". Se face check-in, se învârte roata, apare recompensa.

Toast: "Ai câștigat 10% reducere. Cod: NIBIRU-10."

Vlad spune:

> "Sponsorul nu mai primește doar o impresie. Primește un check-in, o acțiune și un lead. Iar vizitatorul primește un motiv să intre."

**1:30-2:00, food**

Tap pe food court.

Cardul arată:

- "Coadă estimată: 15 minute";

- meniu cu 3 produse;

- buton "Precomandă".

Tap pe "Precomandă", alege un produs, confirmă.

Toast: "Comandă confirmată. Ridici la 21:35."

Vlad spune:

> "Coada devine predictibilă. Omul comandă, vine la ora potrivită, standul are un vârf mai mic."

**2:00-2:30, planul**

Tap pe "Plan".

Se vede:

- reminder la Main Stage;

- comanda la food;

- recompensa sponsorului;

- un scor la activitate.

Vlad spune:

> "Tot ce a făcut vizitatorul este într-un plan simplu. Nu un cont nou, nu o app nouă. Doar harta care devine utilă."

**2:30-3:00, închidere**

Slide cu cifre și arhitectură:

- 4 tipuri de POI;

- 1 motor;

- 0 backend;

- integrare în harta existentă;

- pilot propus: 3 sponsori, 5 food standuri, 1 festival.

Vlad spune:

> "Nu propunem o hartă nouă. Propunem ca harta voastră să vândă mai mult, să aglomereze mai puțin și să măsoare tot."

### 5.3 Backup

- Video de 3 minute, înregistrat cu 24 de ore înainte.

- Build local, pornit din `dist/` pe laptop.

- Telefon de rezervă, cu hotspot.

- Screenshot-uri pentru fiecare ecran.

- Dacă internetul cade, se rulează video-ul și se povestește peste el.

### 5.4 Ce nu se arată în demo

- Setări.

- Insights.

- Toate cele 60 de pin-uri.

- Edge cases.

- Cod.

- Slides lungi.

---

## 6. Informația și navigația

### 6.1 Ecrane

| Ecran | Rol | Intrare |
| --- | --- | --- |
| Hartă | Ecranul principal | Default |
| Card POI | Detalii și acțiune | Tap pe pin sau listă |
| Acum | Feed cu 3 sugestii | Tap pe ticker |
| Plan | Remindere, comenzi, stampile | Buton "Plan" |
| Program scenă | Toate sloturile unei scene | Din cardul de scenă |
| Provocare | Wheel, quiz, check-in | Din cardul de sponsor |
| Recompensă | Cod și confirmare | După provocare |
| Insights | Metrici demo | Din About, ascuns |
| About | Context, surse, reset | Iconiță info |

### 6.2 Navigație mobilă

- Harta este ecranul de bază.

- Sus: logo, indicator "live", search, plan.

- Sub top bar: chips de categorii, scroll orizontal.

- Jos: ticker "Acum" și bară flotantă cu "Hartă", "Acum", "Plan".

- Cardurile sunt bottom sheets cu trei poziții: peek, half, full.

- Sheet-ul nu blochează harta. Se poate închide cu swipe în jos, cu X sau cu tap pe hartă.

- Butonul principal este lipit de jos, deasupra safe area.

### 6.3 Navigație desktop

- Top bar complet.

- Stânga: search, filtre, listă de POI-uri.

- Centru: harta.

- Dreapta: cardul POI selectat sau planul.

- Harta ocupă restul ecranului.

- Nu există bottom sheet pe desktop.

### 6.4 Deep links

| Hash | Ce deschide |
| --- | --- |
| `#/poi/<id>` | Cardul POI |
| `#/stage/<id>` | Programul scenei |
| `#/plan` | Planul |
| `#/now` | Feed-ul Acum |

Reguli:

- La încărcare, se parsează hash-ul și se deschide ecranul.

- La deschiderea unui card, se face `history.pushState`.

- La închidere, se revine la hartă.

- Dacă POI-ul nu există, se afișează un toast și se revine la hartă.

- Nu se pun în URL coordonatele camerei.

---

## 7. Harta

### 7.1 Concept vizual

O dioramă 3D stilizată, nu o hartă realistă.

- sol verde închis, alei bej, apă bleu-negru;

- clădiri joase, cu acoperișuri calde și ferestre aprinse;

- scene cu structuri metalice, lumini pink și purple;

- copaci low-poly, garduri, stâlpi, steaguri;

- pin-uri rotunde, colorate pe categorie, cu iconiță albă;

- etichete pastilă, glass dark, text alb;

- atmosferă de seară, cu ceață ușoară și neon;

- fără realism fotografic, fără texturi complicate.

Referințe:

- harta Nibiru, pentru limbaj și densitate;

- diorama Gloria Glod, pentru camera orthographic și senzația de miniatură;

- Apple Maps dark, pentru curățenia panourilor;

- festival apps, pentru pin-uri și carduri.

### 7.2 Coordonate

Se folosește un sistem local, în metri.

```
const R = 6378137;
const rad = Math.PI / 180;

function project(lat: number, lng: number, center: LatLng) {
  const x = (lng - center.lng) * rad * R * Math.cos(center.lat * rad);
  const z = -(lat - center.lat) * rad * R;
  return { x, z };
}
```

- 1 unitate = 1 metru.

- Y este în sus.

- Nordul este -Z.

- Centrul este media bounds-urilor POI-urilor, nu un punct hardcodat.

- Centrul de fallback, dacă nu există bounds: `43.9655, 28.6418`.

- Se păstrează un `bounds` cu minim și maxim pe X și Z.

- Se adaugă 120 m margine pentru sol.

### 7.3 Sursa geometriei

Se folosește OpenStreetMap pentru fundal:

- clădiri;

- alei pietonale, footway, service;

- apă, plajă, iarbă, parc;

- garduri și limite;

- toalete, baruri, intrări, parcări, dacă există.

Pipeline:

1. `scripts/fetch-osm.mjs` interoghează Overpass API pentru bounding box-ul venue-ului plus 300 m.

1. Se salvează răspunsul brut în `data/osm.raw.json`.

1. `scripts/build-osm.mjs` transformă nodurile și way-urile în poligoane locale.

1. Se simplifică geometria cu toleranță 0.5-1 m.

1. Se elimină poligoanele sub 10 m².

1. Se grupează pe materiale.

1. Se exportă `public/data/osm.geometry.json`.

Dacă OSM este prea zgomotos sau lipsește:

- se folosește un `venue.base.json` desenat manual, cu 30-50 de poligoane;

- se păstrează aceleași straturi și culori;

- nu se blochează proiectul pe importul OSM.

Atribuire obligatorie: "© OpenStreetMap contributors", vizibil în colțul hărții, cu link către `https://www.openstreetmap.org/copyright`.

### 7.4 Straturi

Ordinea de randare, de jos în sus:

1. Cer / fundal.

1. Sol.

1. Apă.

1. Plajă.

1. Iarbă și parc.

1. Alei.

1. Zone colorate, cu opacitate mică.

1. Clădiri.

1. Garduri, stâlpi, copaci, steaguri.

1. Scene și activități.

1. Pin-uri.

1. Etichete HTML.

1. Efecte: pulse, ring, stage lights.

Fiecare strat are un material și un mesaj de selecție. Nu se amestecă totul într-un singur mesh.

### 7.5 Geometrie

**Clădiri**

- Extrude din footprint.

- Înălțime: `height` tag, altfel `building:levels * 3`, altfel 4 m.

- Clamp 3-12 m.

- Acoperiș cu o culoare mai deschisă.

- Fără ferestre modelate. Se pot adăuga benzi emissive pe fațadă pentru clădirile mari.

**Alei**

- Poligon plat la y=0.05.

- Lățime 2-6 m.

- Culoare bej cald.

- Muchii rotunjite? Nu, low-poly.

**Apă**

- Poligon plat la y=0.02.

- Culoare `#0B2A3A`.

- Un shader simplu cu două sine pentru valuri? Nu. O textură procedurală sau o culoare cu puțin emissive.

- Marginea cu o linie deschisă.

**Iarbă și parc**

- Poligon plat la y=0.04.

- Culoare `#143D2B`.

- Câteva pete mai deschise pentru variație.

**Copaci**

- Low-poly: trunchi cilindric + 2 sfere/conuri.

- InstancedMesh, 100-200 bucăți.

- Culori variate, închise.

- Nu se pun pe alei sau pe clădiri.

**Garduri**

- Linii subțiri sau box-uri de 0.1 m.

- Doar acolo unde ajută la citirea zonei.

- Nu se modelează fiecare gard din OSM.

**Steaguri și banner-e**

- Plane-uri simple, cu textură generată în canvas.

- Animate ușor cu un vertex shader? Nu. Rotație mică a mesh-ului, suficient.

### 7.6 Zone

Zonele sunt poligoane mari, cu rol de orientare și filtrare.

| Zonă | ID | Culoare |
| --- | --- | --- |
| Main Stage | `main-stage` | `#FF4D9D` |
| Dome Stage | `dome-stage` | `#C084FC` |
| Food Court | `food-court` | `#FF7A45` |
| Sponsor Row | `sponsor-row` | `#FFB86B` |
| Activity Park | `activity-park` | `#22D3EE` |
| Entrance | `entrance` | `#94A3B8` |
| Bar Area | `bar-area` | `#F472B6` |
| Chill Zone | `chill-zone` | `#34D399` |

Fiecare zonă are:

- `id`, `name`, `description`;

- `polygon` în lat/lng;

- `color`;

- `priority`;

- `poiIds`.

La tap pe o zonă, se deschide un card cu lista de POI-uri din zonă.

### 7.7 Pin-uri

**Categorii**

| Categorie | Culoare | Iconiță | Prioritate |
| --- | --- | --- | --- |
| `stage` | `#FF4D9D` | `Music2` | 1 |
| `sponsor` | `#FFB86B` | `Sparkles` | 2 |
| `food` | `#FF7A45` | `Utensils` | 3 |
| `activity` | `#22D3EE` | `Gamepad2` | 4 |
| `facility` | `#94A3B8` | `Info` | 5 |

**Randare**

- 5 `InstancedMesh`, unul per categorie, cu un disc texturat și un glif.

- Disc alb, colorat per instanță.

- Glif alb, deasupra discului.

- Umbră falsă: un disc negru, transparent, sub pin.

- Scalare în funcție de zoom, astfel încât pin-ul să aibă 24-32 px pe ecran.

- La hover, scalare 1.2 și tooltip.

- La selecție, inel alb și pulse.

**Poziționare**

- Pin-ul stă la y=2.5 m deasupra solului.

- Dacă este într-o clădire, se ridică la înălțimea clădirii + 1 m.

- Pin-urile nu se suprapun la zoom default. Dacă se suprapun, se grupează sau se ascunde cel cu prioritate mai mică.

**Clustere**

- La zoom sub 1.2, pin-urile din aceeași zonă se grupează într-un pin de zonă cu numărul de locații.

- La zoom peste 1.2, se desfac.

- Clusterul nu este obligatoriu pentru demo. Dacă timpul nu ajunge, se ascund pin-urile minore.

### 7.8 Etichete

Etichetele sunt HTML, nu text 3D. Sunt mai clare și mai ușor de stilizat.

- Un singur container `position: absolute; inset: 0; pointer-events: none`.

- Fiecare etichetă este un `div` cu `transform: translate3d(x, y, 0)`.

- Se proiectează poziția 3D cu `Vector3.project(camera)`.

- Se ascund etichetele din spatele camerei și cele din afara ecranului.

- Se afișează maximum 24 de etichete.

- Priorități: scene > sponsori > food > activități > facilități.

- La zoom default: 6 etichete de zonă + 8 POI-uri.

- La zoom mare: toate POI-urile din viewport, maximum 40.

- Collision detection simplă: se sortează după prioritate, se ocupă dreptunghiuri, se sare peste suprapuneri.

- Se recalculează la fiecare 150 ms, nu la fiecare frame.

Eticheta conține:

- un punct colorat;

- numele;

- opțional, un status: "Acum", "15 min", "Deschis".

### 7.9 Cameră

Se folosește `THREE.OrthographicCamera` și `OrbitControls`.

Parametri de bază:

```
const camera = new THREE.OrthographicCamera(
  -frustumSize * aspect / 2,
  frustumSize * aspect / 2,
  frustumSize / 2,
  -frustumSize / 2,
  0.1,
  1000
);

camera.position.set(60, 80, 60);
camera.zoom = 1;

controls.target.set(0, 0, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enablePan = true;
controls.screenSpacePanning = false;
controls.minPolarAngle = 0.45;
controls.maxPolarAngle = 1.35;
controls.minZoom = 0.7;
controls.maxZoom = 5;
controls.touches.ONE = THREE.TOUCH.ROTATE;
controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;
controls.mouseButtons.LEFT = THREE.MOUSE.ROTATE;
controls.mouseButtons.MIDDLE = THREE.MOUSE.DOLLY;
controls.mouseButtons.RIGHT = THREE.MOUSE.PAN;
```

Reguli:

- `controls.target.y` rămâne 0.

- `controls.target.x` și `z` se clamp-ează la bounds-ul venue-ului plus 40 m.

- Unghiul default este 45-50 de grade.

- Se poate roti 360 de grade, fără limite pe azimut.

- Zoom-ul nu este infinit. Se vede de la zona întreagă până la un stand.

- Butonul de reset readuce camera la default.

- Butonul 2D/3D animă camera.

- `prefers-reduced-motion` elimină animațiile.

### 7.10 Mod 2D

- Camera trece la un unghi aproape vertical, 0.01 rad.

- Rotirea este dezactivată.

- Zoom-ul și pan-ul rămân active.

- Pin-urile rămân vizibile, dar fără perspectivă.

- Etichetele se recalculează.

- Trecerea durează 500-700 ms.

- La revenirea în 3D, camera revine la 45-50 de grade și rotirea este activată.

Modul 2D este și fallback-ul pentru telefoanele slabe. Nu este o funcție secundară.

### 7.11 Picking

- `Raycaster` din poziția pointerului.

- `pickables` conține pin-urile și zonele.

- Pentru pin-uri instanced, se folosește `instanceId`.

- Pentru zone, `userData.zoneId`.

- Pe `pointerdown`, se salvează x, y, timp.

- Pe `pointerup`, dacă distanța este sub 8 px și timpul sub 500 ms, se face pick.

- Dacă pointerul s-a mișcat mai mult, este drag, nu tap.

- Hover doar pe desktop, cu throttle la 50 ms.

- Tap pe fundal închide sheet-ul.

- Tap pe un pin deschide cardul și centrează ușor camera pe pin, fără să schimbe zoom-ul.

### 7.12 Performanță

Ținte:

- 40+ FPS pe iPhone 12 și pe un Android mid-range.

- Sub 120 de draw calls.

- Sub 250k triunghiuri.

- Sub 20 MB de texturi.

- Timp de încărcare sub 3 secunde pe 4G.

Tehnici:

- `InstancedMesh` pentru pin-uri, copaci, stâlpi, garduri.

- Merge static geometry pe material.

- Fără shadow maps.

- Pixel ratio maxim 1.75.

- `antialias` doar dacă devicePixelRatio < 2.

- Texturi comprimate, atlas pentru logo-uri.

- `visibilitychange` oprește render loop.

- `ResizeObserver` pentru canvas.

- Adaptive quality:
  - măsoară FPS pe 2 secunde;
  - sub 35 FPS scade pixel ratio cu 0.15, până la 1.0;
  - sub 30 FPS ascunde etichetele secundare;
  - peste 55 FPS timp de 5 secunde crește pixel ratio, până la 1.75.

- `prefers-reduced-motion` oprește pulse-urile și animațiile de cameră.

### 7.13 Fallback WebGL

Dacă WebGL nu este disponibil:

- se afișează un poster static al hărții, `public/posters/map-fallback.webp`;

- posterul are deasupra un overlay cu "Hartă 2D";

- lista de POI-uri rămâne complet funcțională;

- filtrele, căutarea, cardurile și planul funcționează;

- un mesaj discret: "Harta 3D nu este disponibilă pe acest dispozitiv."

Dacă scena Three.js aruncă o excepție la inițializare:

- se prinde eroarea;

- se afișează fallback-ul;

- se loghează în consolă doar în dev;

- nu se blochează aplicația.

---

## 8. Interacțiunea

### 8.1 Modelul unificat

Fiecare POI are un card cu aceeași structură:

1. Header: logo, nume, categorie, status.

1. Corp: descriere scurtă, detalii specifice.

1. Acțiune principală.

1. Acțiune secundară.

1. Progress sau recompensă, dacă există.

Aceeași structură reduce codul și face UI-ul previzibil.

### 8.2 Cardul de scenă

**Conținut**

- Numele scenei.

- Status: "Acum" sau "Urmează".

- Artistul curent, interval orar.

- Următorul artist, interval orar.

- Genul muzical.

- Buton "Pune reminder".

- Buton "Vezi programul".

**Stări**

- `live`: există un slot care acoperă `now`.

- `next`: nu există slot live, dar există unul viitor.

- `closed`: nu există sloturi viitoare.

**Reminder**

- Se salvează în plan: `slotId`, `stageId`, `artist`, `start`.

- Se afișează toast: "Reminder setat pentru 22:15."

- Dacă există deja, butonul devine "Reminder setat" și se poate șterge.

- Nu se cere permisiune de notificări. Este doar în plan.

**Program**

- Sheet cu toate sloturile zilei.

- Sloturile trecute sunt estompate.

- Slotul live are un badge "Acum".

- Sloturile viitoare au buton de reminder.

### 8.3 Cardul de sponsor

**Conținut**

- Logo și nume.

- Tipul activării: wheel, quiz, check-in, stamp.

- Descriere scurtă.

- Recompensă.

- Buton "Începe provocarea".

- Dacă este completat: "Ai completat provocarea" și codul.

**Fluxul wheel**

1. Tap pe "Începe provocarea".

1. Se afișează un check-in simulat, 800-1200 ms.

1. Apare roata cu 6 segmente.

1. Utilizatorul apasă "Învârte".

1. Roata se învârte 2.5-3.5 secunde, cu easing.

1. Se oprește pe un segment.

1. Apare recompensa, cu cod.

1. Se salvează stampila în plan.

1. Buton "Adaugă în plan" sau "Am înțeles".

**Reguli demo**

- Primul spin este câștigător, pentru un demo previzibil.

- Spinurile următoare sunt random.

- Codul este local, de forma `NIBIRU-XXXX`.

- Nu se validează nimic.

- Se afișează "Demo. Codul nu este real." doar în About, nu pe ecranul de recompensă.

**Stamps**

- Un sponsor poate avea 3 stampile.

- După 3 stampile, se deblochează o recompensă mare.

- Pentru demo, un singur sponsor are 3 stampile, restul au o provocare.

### 8.4 Cardul de food

**Conținut**

- Numele standului.

- Status: deschis / închis.

- Coadă estimată: "10-15 min".

- Meniu cu 3 produse, prețuri în lei.

- Timp de preparare.

- Buton "Precomandă".

**Fluxul de precomandă**

1. Tap pe "Precomandă".

1. Se deschide un sheet cu meniul.

1. Se alege produsul și cantitatea.

1. Se apasă "Confirmă comanda".

1. Se calculează pickup time: `now + queue + prep + 2 min buffer`.

1. Se salvează comanda în plan.

1. Toast: "Comandă confirmată. Ridici la 21:35."

1. În plan, comanda are status "În preparare" și un countdown.

**Reguli**

- Nu se colectează date personale.

- Nu se face plată.

- Text: "Plătești la stand."

- Dacă standul este închis, butonul este disabled.

- Datele de coadă sunt demo, dar afișează "actualizat acum 2 min".

### 8.5 Cardul de activitate

**Conținut**

- Numele activității.

- Tipul: wheel, basketball, quiz, photo.

- Timp de așteptare.

- Status: deschis / plin.

- Buton "Joacă".

- Buton "Clasament".

**Fluxul demo**

- Se folosește același component `Wheel` ca la sponsori, dacă activitatea este wheel.

- Pentru basketball, un mini-joc de 10 secunde: 3 aruncări, tap pe un target.

- Scorul se salvează local.

- Leaderboard-ul are 5 intrări seed.

- Utilizatorul apare highlight.

- Maximum 3 încercări.

**Reguli**

- Nu se promit premii reale.

- Scorul este demo.

- Leaderboard-ul este local, nu global.

### 8.6 Planul

Planul este locul unde se adună tot ce a făcut utilizatorul.

**Secțiuni**

1. **Urmează**: remindere la scene, sortate cronologic.

1. **Comenzi**: precomenzi food, cu pickup time și status.

1. **Provocări**: stampile și recompense.

1. **Activitate**: scoruri și leaderboard.

**Stări goale**

- "Nu ai nimic în plan. Adaugă o scenă sau o comandă."

- "Nu ai provocări completate. Începe cu un sponsor."

- "Nu ai jucat încă. Alege o activitate."

**Acțiuni**

- Șterge un reminder.

- Anulează o comandă demo.

- Resetează demo-ul, cu confirmare.

- Distribuie planul? Nu. Prea mult.

**Persistență**

- `localStorage` cheia `nibiru-live:v1`.

- Se salvează doar planul, onboarding-ul și insights-urile.

- Nu se salvează camera, filtrele sau POI-ul selectat.

### 8.7 Feed-ul "Acum"

Un ticker orizontal, sub top bar, cu 3 sugestii:

- "Main Stage: Artist Demo până la 22:00";

- "Food Court: 15 min coadă";

- "Provocare: 3 stampile la sponsorul X".

Reguli:

- Se calculează din date și `now`.

- Se sortează după urgență: live > începe în 30 min > coadă mare > provocare.

- Maximum 3 pe mobil, 5 pe desktop.

- Tap pe un item deschide POI-ul.

- Se actualizează la 60 de secunde.

- Nu se afișează item-uri din categorii filtrate.

### 8.8 Insights demo

Un panou ascuns, accesibil din About, pentru pitch.

Metrici:

- `map_open`;

- `poi_open`;

- `category_filter`;

- `search`;

- `reminder_set`;

- `challenge_start`;

- `challenge_complete`;

- `order_created`;

- `activity_join`;

- `plan_open`.

Afișare:

- număr total;

- funnel: map_open -> poi_open -> action -> complete;

- conversie;

- top 3 categorii;

- buton "Resetează".

Scop:

- să arăți că prototipul măsoară ce se întâmplă;

- să discuți despre valoarea pentru sponsori;

- să nu para doar o animație.

---

## 9. UI

### 9.1 Principii

- Mobile-first, dar nu mobil exclusiv.

- Harta este eroul. UI-ul nu o acoperă.

- O singură acțiune principală per card.

- Text scurt, română naturală.

- Fără emoji în UI.

- Fără modaluri care blochează harta.

- Fără scroll orizontal accidental.

- Safe areas respectate.

- Ținte de tap de minimum 44 px.

### 9.2 Layout mobil

```
+----------------------------------+
| Logo   live   search   plan      |
+----------------------------------+
| [Tot] [Scene] [Food] [Sponsori]  |
+----------------------------------+
|                                  |
|                                  |
|            HARTA 3D              |
|                                  |
|                                  |
|                                  |
+----------------------------------+
| Acum: Main Stage 22:00  ->       |
+----------------------------------+
| Hartă        Acum        Plan    |
+----------------------------------+
```

- Top bar: 56 px + safe area.

- Chips: 44 px înălțime, scroll orizontal.

- Ticker: 48 px, glass, deasupra barei de jos.

- Bara de jos: 64 px + safe area.

- Harta ocupă tot restul.

- Sheet-ul urcă peste ticker și bară, dar lasă un peek vizibil.

- Butonul de închidere este în colțul din dreapta sus al sheet-ului.

- CTA-ul este sticky la fundul sheet-ului.

### 9.3 Layout desktop

```
+------------------------------------------------------+
| Logo   live   search   plan                          |
+----------------+---------------------+---------------+
| Filtre         |                     | Card POI      |
| Căutare        |      HARTA 3D       | sau Plan      |
| Listă POI      |                     |               |
+----------------+---------------------+---------------+
```

- Sidebar stânga: 320 px.

- Panou dreapta: 380 px.

- Harta: restul.

- Top bar: 64 px.

- Sidebar-ul are scroll independent.

- Panoul dreapta se închide cu X.

- Harta nu se micșorează sub 500 px lățime.

### 9.4 Componente

| Componentă | Rol |
| --- | --- |
| `TopBar` | Logo, live, search, plan |
| `CategoryChips` | Filtre |
| `MapView` | Canvas + pin-uri + labels |
| `NowTicker` | 3 sugestii |
| `BottomNav` | Hartă, Acum, Plan |
| `PoiSheet` | Card unificat |
| `StageSheet` | Program scenă |
| `SponsorSheet` | Provocare |
| `FoodSheet` | Meniu și precomandă |
| `ActivitySheet` | Joc și leaderboard |
| `PlanSheet` | Plan personal |
| `Wheel` | Roata reutilizabilă |
| `Toast` | Feedback |
| `SearchSheet` | Căutare |
| `InsightsSheet` | Metrici demo |
| `AboutSheet` | Context, surse, reset |

### 9.5 Design tokens

```css
:root {
  --bg: #070B18;
  --bg-soft: #0B1220;
  --panel: rgba(16, 23, 40, 0.86);
  --panel-solid: #101728;
  --border: rgba(255, 255, 255, 0.08);
  --border-strong: rgba(255, 255, 255, 0.16);

  --text: #F8FAFC;
  --text-soft: #CBD5E1;
  --text-muted: #94A3B8;

  --pink: #FF4D9D;
  --purple: #8B5CF6;
  --cyan: #22D3EE;
  --amber: #FFB86B;
  --orange: #FF7A45;
  --green: #34D399;

  --stage: #FF4D9D;
  --sponsor: #FFB86B;
  --food: #FF7A45;
  --activity: #22D3EE;
  --facility: #94A3B8;

  --radius-sm: 12px;
  --radius-md: 18px;
  --radius-lg: 24px;
  --radius-pill: 999px;

  --shadow-panel: 0 18px 60px rgba(0, 0, 0, 0.45);
  --shadow-pin: 0 6px 18px rgba(0, 0, 0, 0.35);

  --font-display: "Space Grotesk", "Archivo", system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
}
```

Reguli:

- Fundal dark navy, nu negru pur.

- Panouri cu blur și border subtil.

- Accent pink pentru acțiuni primare.

- Culoarea categoriei se folosește pentru pin, badge și iconiță, nu pentru tot cardul.

- Text principal alb, secundar gri.

- Umbre mari, difuze.

- Colțuri 18-24 px.

- Fără gradiente puternice pe carduri. Doar pe hero și pe roată.

### 9.6 Tipografie

- Display: `Space Grotesk`, 600-700.

- Body: `Inter`, 400-600.

- Titluri: 20-28 px pe mobil, 28-36 px pe desktop.

- Etichete: 12-14 px.

- Butoane: 15-16 px, 600.

- Suport complet pentru diacritice românești.

- Line-height 1.2 pentru titluri, 1.5 pentru text.

### 9.7 Motion

- Sheet: 280 ms, cubic-bezier(0.22, 1, 0.36, 1).

- Pin select: 180 ms.

- Pulse: 1.8 s, infinite, doar pe stage live.

- Roata: 3 s, ease-out.

- Toast: 200 ms in, 3 s, 200 ms out.

- Camera: 600 ms.

- `prefers-reduced-motion`: toate animațiile devin instant sau 80 ms.

### 9.8 Accesibilitate

- Contrast minim 4.5:1 pentru text.

- `aria-label` pe butoanele cu iconiță.

- `role="dialog"` pe sheet-uri, cu `aria-labelledby`.

- Focus pe titlul sheet-ului la deschidere.

- Escape închide sheet-ul.

- Focus ring vizibil pe desktop.

- Nu se folosește culoarea singură pentru status. Se adaugă text.

- Pin-urile au echivalent în listă, pentru cititoare de ecran.

- `prefers-reduced-motion` respectat.

- Textul poate fi mărit la 200% fără să spargă layout-ul.

### 9.9 Copy

Ton: direct, energic, românesc, fără corporatespeak.

Exemple:

- "Ce faci acum?"

- "Vezi ce se întâmplă"

- "Pune reminder"

- "Ridică la 21:35"

- "Coadă: 15 min"

- "Începe provocarea"

- "Ai câștigat 10% reducere"

- "Planul meu"

- "Nu ai nimic în plan."

- "Demo hackathon. Date simulate."

Nu se folosesc:

- "Utilizatorul poate selecta..."

- "Explorați categoria..."

- "În conformitate cu..."

- "Lorem ipsum"

- emoji.

---

## 10. Date

### 10.1 Surse

1. **Harta publică Nibiru**: nume, categorie, coordonate, logo. Se folosește ca referință și, dacă este accesibil, ca snapshot.

1. **OpenStreetMap**: geometrie de fundal.

1. **Date demo**: program de scenă, meniuri, provocări, leaderboard.

1. **Nibiru events**: numele evenimentului, dacă este public.

Reguli:

- Nu se apelează endpoint-uri nedocumentate la runtime.

- Nu se pun chei API în client.

- Snapshot-ul se face o singură dată, se salvează în `public/data/`.

- Logourile se descarcă local, nu se face hotlink.

- Se păstrează atribuirea OSM.

- Datele demo sunt marcate în About.

### 10.2 Schema

```
export type Category = 'stage' | 'sponsor' | 'food' | 'activity' | 'facility';

export type PoiStatus = 'open' | 'closed' | 'live' | 'soon';

export interface BasePoi {
  id: string;
  name: string;
  category: Category;
  subtype: string;
  lat: number;
  lng: number;
  zoneId: string;
  logo?: string;
  short: string;
  description?: string;
  tags: string[];
  status: PoiStatus;
  featured?: boolean;
}

export interface StagePoi extends BasePoi {
  category: 'stage';
  capacity?: number;
}

export interface SponsorPoi extends BasePoi {
  category: 'sponsor';
  challenge: SponsorChallenge;
}

export interface FoodPoi extends BasePoi {
  category: 'food';
  cuisine: string;
  queueMinutes: number;
  prepMinutes: number;
  menu: MenuItem[];
}

export interface ActivityPoi extends BasePoi {
  category: 'activity';
  activityType: 'wheel' | 'basketball' | 'quiz' | 'photo';
  waitMinutes: number;
  maxAttempts: number;
}

export interface FacilityPoi extends BasePoi {
  category: 'facility';
  facilityType: 'entrance' | 'toilet' | 'info' | 'merch' | 'first-aid' | 'charging' | 'locker';
}

export type Poi = StagePoi | SponsorPoi | FoodPoi | ActivityPoi | FacilityPoi;

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  currency: 'RON';
  tags: string[];
}

export interface SponsorChallenge {
  id: string;
  type: 'wheel' | 'quiz' | 'checkin' | 'stamp';
  title: string;
  description: string;
  reward: string;
  rewardCode: string;
  segments?: WheelSegment[];
  requiredStamps?: number;
}

export interface WheelSegment {
  id: string;
  label: string;
  weight: number;
  isWin: boolean;
}

export interface StageSlot {
  id: string;
  stageId: string;
  artist: string;
  start: string;
  end: string;
  genre: string;
  image?: string;
  description?: string;
}

export interface Zone {
  id: string;
  name: string;
  description: string;
  color: string;
  polygon: [number, number][];
  priority: number;
  poiIds: string[];
}

export interface EventInfo {
  id: string;
  name: string;
  venue: string;
  startDate: string;
  endDate: string;
  demoNow: string;
  timezone: string;
}
```

### 10.3 Exemplu POI

```json
{
  "id": "sponsor-aurora",
  "name": "Aurora Telecom",
  "category": "sponsor",
  "subtype": "activation",
  "lat": 43.96582,
  "lng": 28.64124,
  "zoneId": "sponsor-row",
  "logo": "/logos/aurora.webp",
  "short": "Învârte roata și câștigă un voucher.",
  "description": "Standul Aurora este lângă intrarea principală.",
  "tags": ["telecom", "voucher", "wheel"],
  "status": "open",
  "featured": true,
  "challenge": {
    "id": "ch-aurora-wheel",
    "type": "wheel",
    "title": "Roata Aurora",
    "description": "Check-in la stand și învârte roata.",
    "reward": "10% reducere",
    "rewardCode": "NIBIRU-10",
    "segments": [
      { "id": "s1", "label": "10% reducere", "weight": 1, "isWin": true },
      { "id": "s2", "label": "Bere gratis", "weight": 1, "isWin": true },
      { "id": "s3", "label": "Sticker", "weight": 1, "isWin": true },
      { "id": "s4", "label": "Mai încearcă", "weight": 1, "isWin": false },
      { "id": "s5", "label": "Voucher 5 lei", "weight": 1, "isWin": true },
      { "id": "s6", "label": "Mai încearcă", "weight": 1, "isWin": false }
    ]
  }
}
```

### 10.4 Exemplu slot de scenă

```json
{
  "id": "slot-main-2100",
  "stageId": "stage-main",
  "artist": "Artist Demo",
  "start": "2027-07-15T21:00:00+03:00",
  "end": "2027-07-15T22:00:00+03:00",
  "genre": "pop",
  "description": "Set principal de seară."
}
```

### 10.5 Dataset demo

Se creează un set de 60-80 POI-uri:

- 3 scene;

- 8 sponsori;

- 8 food standuri;

- 5 activități;

- 10 facilități;

- 30-40 POI-uri suplimentare din snapshot, fără interacțiune, doar pentru densitate.

Fiecare POI interactiv are cel puțin o acțiune.

Date demo obligatorii:

- 18 sloturi de scenă, 6 pe scenă, între 18:00 și 02:00.

- 8 meniuri cu 3 produse fiecare.

- 8 provocări de sponsor.

- 5 leaderboard-uri cu 5 intrări.

- 6 zone cu poligoane.

### 10.6 Timpul

- `DEMO_NOW = "2027-07-15T21:00:00+03:00"`.

- Evenimentul demo: "Galaxia Festival 2027".

- Toate statusurile se calculează față de `DEMO_NOW`, nu față de ceasul real.

- UI-ul afișează ora României.

- `formatTime` folosește `Intl.DateTimeFormat('ro-RO', { hour: '2-digit', minute: '2-digit' })`.

- `getStageStatus(slot, now)` returnează `live`, `next`, `past`.

- `getNextSlot(stageId, now)` returnează primul slot cu `start > now`.

- `getPickupTime(now, queue, prep)` returnează `now + queue + prep + 2 min`.

Opțional, pentru pitch:

- un slider în Insights care schimbă `DEMO_NOW` între 18:00 și 02:00;

- schimbă statusurile, luminile și feed-ul;

- nu este necesar pentru demo-ul de bază.

### 10.7 Persistență

```
interface PersistedState {
  plan: {
    reminders: Reminder[];
    orders: Order[];
    stamps: Stamp[];
    activityScores: ActivityScore[];
  };
  seenOnboarding: boolean;
  insights: Record<string, number>;
}
```

- Cheia: `nibiru-live:v1`.

- Se citește la startup.

- Se validează cu Zod.

- Dacă este corrupt, se șterge și se pornește curat.

- Buton "Resetează demo" în About.

### 10.8 DataSource

Se abstractizează sursa de date, ca prototipul să poată fi integrat.

```
export interface DataSource {
  getEvent(): Promise<EventInfo>;
  getPois(): Promise<Poi[]>;
  getZones(): Promise<Zone[]>;
  getStageSlots(): Promise<StageSlot[]>;
  getLeaderboard(activityId: string): Promise<LeaderboardEntry[]>;
}
```

Implementări:

- `DemoDataSource`: citește JSON-urile locale, simulează 150-300 ms latență.

- `NibiruDataSource`: stub, aruncă "Not implemented" și documentează pașii de integrare.

UI-ul nu știe de unde vin datele. Primește `Poi[]` și `Zone[]`.

---

## 11. Arhitectură tehnică

### 11.1 Stack

| Strat | Tehnologie |
| --- | --- |
| Build | Vite 6 |
| UI | React 18 + TypeScript strict |
| 3D | Three.js 0.174 |
| Stare | Zustand |
| Validare | Zod |
| Iconițe | Lucide React |
| CSS | CSS custom properties, fără framework |
| Teste | Vitest + Testing Library + Playwright |
| Package manager | pnpm |
| Node | 22+ |

Nu se folosesc:

- Redux;

- Tailwind, decât dacă echipa îl stăpânește deja;

- framer-motion;

- UI kit generic;

- backend;

- bază de date.

### 11.2 Structură

```
nibiru-live/
  public/
    data/
      event.json
      pois.json
      zones.json
      stages.json
      food.json
      challenges.json
      activities.json
      leaderboard.json
      osm.geometry.json
    posters/
      map-fallback.webp
    logos/
      ...
  src/
    main.tsx
    App.tsx
    styles/
      tokens.css
      base.css
      map.css
      ui.css
    map/
      MapWorld.ts
      camera.ts
      controls.ts
      labels.ts
      pins.ts
      picking.ts
      materials.ts
      tween.ts
      build/
        base.ts
        buildings.ts
        paths.ts
        nature.ts
        zones.ts
        props.ts
        lights.ts
    ui/
      AppShell.tsx
      TopBar.tsx
      CategoryChips.tsx
      MapView.tsx
      NowTicker.tsx
      BottomNav.tsx
      PoiSheet.tsx
      StageSheet.tsx
      SponsorSheet.tsx
      FoodSheet.tsx
      ActivitySheet.tsx
      PlanSheet.tsx
      SearchSheet.tsx
      InsightsSheet.tsx
      AboutSheet.tsx
      Wheel.tsx
      Toast.tsx
      Icon.tsx
    data/
      schema.ts
      types.ts
      load.ts
      demo-source.ts
      nibiru-source.ts
      time.ts
      format.ts
    state/
      useAppStore.ts
      insights.ts
    lib/
      hash.ts
      storage.ts
      search.ts
      random.ts
  scripts/
    fetch-osm.mjs
    build-osm.mjs
    validate-data.mjs
    make-poster.mjs
  docs/
    SPEC.md
    DEMO.md
    HANDOFF.md
  package.json
  vite.config.ts
  tsconfig.json
  index.html
```

### 11.3 Fluxul de date

```mermaid
flowchart LR
  JSON[Date JSON] --> Zod[Validare Zod]
  Zod --> DS[DemoDataSource]
  DS --> Store[Zustand Store]
  Store --> UI[React UI]
  Store --> Map[MapWorld]
  Map --> Canvas[Three.js Canvas]
  UI --> Sheets[Sheet-uri]
  Sheets --> Store
  Store --> LS[localStorage]
```

### 11.4 MapWorld

Clasa `MapWorld` este singura care atinge Three.js.

```
export class MapWorld {
  constructor(canvas: HTMLCanvasElement, data: MapData, callbacks: MapCallbacks);
  init(): Promise<void>;
  dispose(): void;
  resize(): void;
  setViewMode(mode: '3d' | '2d'): void;
  setCategoryFilter(categories: Category[]): void;
  setSelectedPoi(id: string | null): void;
  focusPoi(id: string): void;
  resetCamera(): void;
  render(): void;
}
```

React nu manipulează camera, mesh-urile sau raycasting-ul direct.

### 11.5 Starea

```
interface AppState {
  selectedPoiId: string | null;
  selectedZoneId: string | null;
  sheet: 'poi' | 'stage' | 'sponsor' | 'food' | 'activity' | 'plan' | 'search' | 'about' | null;
  viewMode: '3d' | '2d';
  categories: Category[];
  query: string;
  plan: PlanState;
  insights: Record<string, number>;
  toast: Toast | null;
  demoNow: string;
}
```

Acțiuni:

- `selectPoi(id)`

- `closeSheet()`

- `setViewMode(mode)`

- `toggleCategory(category)`

- `setQuery(query)`

- `addReminder(reminder)`

- `removeReminder(slotId)`

- `addOrder(order)`

- `addStamp(stamp)`

- `addActivityScore(score)`

- `incrementInsight(event)`

- `resetDemo()`

### 11.6 Hash routing

```
function parseHash(): Route {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const [kind, id] = hash.split('/');
  if (kind === 'poi' && id) return { kind: 'poi', id };
  if (kind === 'stage' && id) return { kind: 'stage', id };
  if (kind === 'plan') return { kind: 'plan' };
  if (kind === 'now') return { kind: 'now' };
  return { kind: 'map' };
}
```

- `hashchange` ascultă și actualizează store-ul.

- `selectPoi` setează `location.hash`.

- `closeSheet` revine la `#/`.

- Nu se face reload.

### 11.7 Build scripts

**`fetch-osm.mjs`**

- Input: `VENUE_CENTER`, `RADIUS_M`.

- Query Overpass pentru building, highway, natural, landuse, leisure, barrier, amenity.

- User-Agent clar.

- Salvează `data/osm.raw.json`.

- Cache: dacă fișierul există și `--force` nu este dat, nu reface request-ul.

**`build-osm.mjs`**

- Citește `osm.raw.json`.

- Construiește noduri și way-uri.

- Proiectează în coordonate locale.

- Simplifică.

- Grupează pe material.

- Scrie `public/data/osm.geometry.json`.

**`validate-data.mjs`**

- Validează toate JSON-urile cu Zod.

- Verifică ID-uri unice.

- Verifică categorii valide.

- Verifică `zoneId` existent.

- Verifică sloturi de scenă fără suprapuneri.

- Verifică coordonate în bounds.

- Verifică meniuri și prețuri.

- Iese cu cod 1 la eroare.

**`make-poster.mjs`**

- Pornește build-ul.

- Deschide harta cu Playwright.

- Așteaptă încărcarea.

- Face screenshot 1200x1600.

- Salvează `public/posters/map-fallback.webp`.

### 11.8 Deploy

- Build static: `pnpm build`.

- Output: `dist/`.

- Hosting: orice platformă statică disponibilă în threadul de implementare.

- HTTPS obligatoriu.

- Fără variabile de mediu.

- Fără secrete.

- Se deployează în prima zi, apoi la fiecare milestone.

- Se testează linkul public pe telefon.

- Se generează un QR code către link pentru slide-ul final.

### 11.9 Teste

**Unit**

- `time.ts`: statusuri de scenă, pickup time, formatare.

- `search.ts`: diacritice, rezultate, empty state.

- `insights.ts`: increment, funnel, reset.

- `schema.ts`: date valide și invalide.

**Component**

- `PoiSheet` afișează CTA corect pentru fiecare categorie.

- `PlanSheet` afișează empty state.

- `Wheel` se oprește pe un segment valid.

- `CategoryChips` filtrează.

**E2E**

1. Se deschide harta.

1. Se caută "Main Stage".

1. Se deschide cardul.

1. Se pune reminder.

1. Se deschide planul și se vede reminderul.

1. Se deschide un sponsor.

1. Se completează provocarea.

1. Se vede recompensa în plan.

1. Se deschide food.

1. Se face precomandă.

1. Se vede comanda în plan.

1. Se deschide o activitate.

1. Se joacă și se vede scorul.

E2E-ul nu trebuie să apese pe canvas. Folosește căutarea și lista, care sunt deterministe.

**Visual**

- Screenshot 390x844.

- Screenshot 1440x900.

- Comparare manuală la fiecare milestone.

**Device**

- iPhone 12/13, Safari.

- Android mid-range, Chrome.

- Desktop Chrome.

- Test cu 4G throttling.

- Test cu `prefers-reduced-motion`.

---

## 12. Plan de execuție

### 12.1 Pre-build, 8-11 decembrie

**8 decembrie: fundația**

- proiect nou, Vite + React + TS;

- schema de date și JSON-urile demo;

- script OSM;

- hartă 3D cu sol, clădiri, alei;

- cameră, orbit, zoom, pan, reset;

- deploy public.

Ieșire: un link public cu harta goală, dar navigabilă.

**9 decembrie: harta utilă**

- pin-uri pe categorii;

- etichete;

- filtre;

- căutare;

- listă;

- card de POI;

- 2D/3D;

- fallback WebGL.

Ieșire: poți găsi și deschide orice POI.

**10 decembrie: hero flow**

- card de scenă;

- now/next;

- reminder;

- card de sponsor;

- wheel;

- recompensă;

- plan;

- insights de bază.

Ieșire: demo-ul de scenă + sponsor merge cap-coadă.

**11 decembrie: finisaj**

- food precomandă;

- activitate și leaderboard;

- polish vizual;

- test pe telefon;

- poster fallback;

- video de backup;

- pitch;

- deploy final.

Ieșire: demo complet, repetat de 3 ori.

### 12.2 Hackathon, 24 de ore

| Interval | Ce se face | Rezultat |
| --- | --- | --- |
| 0-2h | Setup, date, deploy, smoke test | Link public |
| 2-6h | Hartă, pin-uri, filtre, carduri | Harta utilizabilă |
| 6-12h | Stage + sponsor + plan | Hero flow |
| 12-18h | Food + activity + polish | Demo complet |
| 18-21h | Test telefon, video backup, pitch | Demo stabil |
| 21-24h | Buffer, fix-uri, final deploy | Predare |

Reguli:

- La fiecare 4 ore, un demo de 2 minute.

- Nimic nu intră în `main` fără să treacă build-ul.

- Se deployează la fiecare 4 ore.

- La 18h, feature freeze. Doar fix-uri.

- La 21h, video-ul de backup este gata.

### 12.3 Roluri

**Persoana A, harta**

- Three.js;

- OSM;

- cameră, controls, picking;

- pin-uri, etichete;

- performanță;

- fallback.

**Persoana B, produs și UI**

- React;

- layout;

- sheet-uri;

- stare;

- flow-uri;

- accesibilitate.

**Persoana C, date și demo**

- dataset;

- conținut;

- QA;

- test pe telefon;

- video;

- pitch.

**Vlad**

- decizii de produs;

- validare vizuală;

- pitch;

- relația cu organizatorii.

### 12.4 Ritualuri

- Standup de 10 minute la fiecare 4 ore.

- Un `STATUS.md` cu: merge, nu merge, blocaje.

- Un singur owner per zonă.

- Orice schimbare de scope se notează în `STATUS.md`.

- La finalul fiecărei zile, un demo de 3 minute.

---

## 13. Riscuri și fallback

| Risc | Probabilitate | Impact | Fallback |
| --- | --- | --- | --- |
| Datele publice nu sunt accesibile | Medie | Mediu | Dataset manual de 60 POI-uri |
| OSM prea complex | Medie | Mediu | Hartă desenată manual, 30-50 poligoane |
| 3D prea lent pe telefon | Medie | Mare | Mod 2D, pixel ratio 1.0, mai puține etichete |
| Timpul nu ajunge | Mare | Mare | Taie activități, insights, food precomandă |
| Logourile nu pot fi folosite | Mică | Mic | Monograme și iconițe de categorie |
| Internetul cade la demo | Medie | Mare | Video backup, build local |
| Echipa nu se sincronizează | Medie | Mediu | Standup, owner clar, deploy des |
| Harta arată ca un clone | Medie | Mediu | Stilizare proprie, date demo, focus pe interacțiune |
| Prea multe feature-uri | Mare | Mare | Hero flow, restul opțional |

Regula de aur: un demo mic care merge bate un demo mare care aproape merge.

---

## 14. Decizii deschise

Acestea pot fi confirmate de Vlad. Dacă nu, se folosesc default-urile.

| Decizie | Default | De confirmat |
| --- | --- | --- |
| Nume | Nibiru Live | Da |
| Hero | Scene + sponsori | Da |
| Event demo | Galaxia Festival 2027 | Nu |
| Ora demo | 21:00 | Nu |
| Logouri reale | Da, pentru demo | Da |
| Program real | Dacă există public | Nu |
| Deployment | Platformă statică disponibilă | Nu |
| Telefon demo | iPhone 13 | Da |
| Limba | Română | Nu |
| Date personale | Nu se colectează | Nu |

---

## 15. Livrabile

La finalul pre-build-ului:

- proiect `nibiru-live/`;

- link public;

- hartă 3D cu 60+ POI-uri;

- filtre, căutare, carduri;

- hero flow funcțional;

- plan persistent;

- fallback WebGL;

- `SPEC.md`;

- `DEMO.md`;

- `HANDOFF.md`;

- video de backup;

- pitch de 3 minute.

La finalul hackathonului:

- link public final;

- demo stabil;

- video;

- slide-uri;

- cod curat;

- `HANDOFF.md` actualizat.

---

## 16. Anexe

### A. Maparea categoriilor

| Categorie Nibiru | Categorie noastră | Interacțiune |
| --- | --- | --- |
| Stage, scene, main stage | `stage` | Reminder, program |
| Sponsor, brand, activation | `sponsor` | Check-in, wheel, stamp |
| Food, bar, restaurant, coffee | `food` | Meniu, coadă, precomandă |
| Activity, games, sports | `activity` | Join, scor, leaderboard |
| Toilets, entrance, info, merch | `facility` | Informații, hartă |
| Altele | `facility` | Doar pin și descriere |

### B. Copy deck

**Top bar**

- `NIBIRU LIVE`

- `Acum`

- `Hartă`

- `Plan`

- `Caută`

**Chips**

- `Tot`

- `Scene`

- `Food`

- `Sponsori`

- `Activități`

- `Facilități`

**Stage**

- `Acum pe scenă`

- `Urmează`

- `Pune reminder`

- `Reminder setat`

- `Vezi programul`

**Sponsor**

- `Provocare`

- `Începe provocarea`

- `Check-in la stand`

- `Învârte`

- `Ai câștigat`

- `Adaugă în plan`

**Food**

- `Coadă estimată`

- `Precomandă`

- `Plătești la stand`

- `Ridici la`

- `Comandă confirmată`

**Activity**

- `Joacă`

- `Clasament`

- `Încercări rămase`

- `Ai intrat pe locul`

**Plan**

- `Planul meu`

- `Urmează`

- `Comenzi`

- `Provocări`

- `Activitate`

- `Nu ai nimic în plan.`

**Empty states**

- `Nu am găsit nimic. Încearcă alt cuvânt.`

- `Nu sunt locații pentru filtrele alese.`

- `Programul nu este disponibil încă.`

- `Standul este închis acum.`

### C. Pitch

**Slide 1**

Nibiru Live.
Harta care îți spune ce să faci acum.

**Slide 2**

Problema:
182 de locații. 3 scene. 30+ standuri.
Vizitatorul nu știe ce se întâmplă în următoarele 30 de minute.

**Slide 3**

Soluția:
Un strat de interacțiune peste harta existentă.
Scene, sponsori, food, activități.

**Slide 4**

Demo live.

**Slide 5**

Valoare:

- mai mult timp în festival;

- mai puțină coadă;

- lead-uri pentru sponsori;

- date pentru organizator.

**Slide 6**

Integrare:

- datele existente;

- un widget nou;

- fără app nouă;

- pilot în 2 săptămâni.

**Slide 7**

Echipa și mulțumire.

### D. Prompt pentru threadul de implementare

```
Citește integral specificația din docs/nibiru-live/SPEC-NIBIRU-LIVE.md.

Construiește prototipul Nibiru Live într-un proiect nou, în folderul nibiru-live/.
Nu modifica proiectul gloria-glod/.

Începe cu faza 1:
1. Creează proiectul Vite + React + TypeScript.
2. Creează schema Zod și datasetul demo.
3. Implementează harta 3D cu Three.js, camera orthographic, orbit, zoom, pan și reset.
4. Deployează public și trimite linkul.

Respectă deciziile fixate:
- hero: scene + sponsori;
- food și activități sunt secundare;
- fără backend;
- date demo și localStorage;
- mobile-first;
- fără em dashes în UI sau documente.

La fiecare milestone, rulează build-ul, testează pe telefon și actualizează HANDOFF.md.
```

---

## 17. Definiția de "gata"

Prototipul este gata când:

- linkul public merge pe telefon;

- harta afișează 60+ POI-uri;

- 3D/2D, orbit, zoom, pan și reset funcționează;

- filtrele și căutarea funcționează;

- cardul de scenă are now/next și reminder;

- cardul de sponsor are provocare și recompensă;

- cardul de food are coadă și precomandă;

- cardul de activitate are join și leaderboard;

- planul persistă după refresh;

- fallback-ul WebGL funcționează;

- nu există erori în consolă;

- demo-ul de 3 minute se termină fără intervenție;

- video-ul de backup există;

- pitch-ul a fost repetat de 3 ori.

---

*Document pregătit pentru threadul de implementare Nibiru Live. Versiunea 1.0, 8 decembrie 2026.*

