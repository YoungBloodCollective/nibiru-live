# HANDOFF

Stare la 11 decembrie 2026, după faza 1 (fundația + harta utilă) hero flow-ul (scene + sponsori), food, activități, About, Insights, layoutul de desktop, posterul, QR-ul, testele, DEMO.md, modul de prezentare, slide-ul cu circuitul datelor, distribuirea la sponsori și stratul de integrare (DataSource și EventSink). Spec-ul e în `docs/nibiru-live/SPEC-NIBIRU-LIVE.md`.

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
- **Hero flow:**
  - card de scenă cu „Pune reminder” pentru următorul artist și „Vezi programul”;
  - 8 provocări la sponsori (`src/data/challenges.ts`), dintre care 7 cu roata (check-in, apoi 6 segmente; primul spin câștigă) și una cu stampile: Turul Lidl, 3 standuri, smoothie la final. Fiecare provocare dă un cod `NIBIRU-XXXX`;
  - Planul (remindere și provocări), salvat în `localStorage` sub cheia `nibiru-live:v1`, cu buton „Resetează demo”;
  - Acum: un ticker pe hartă cu 3 sugestii (scenă live, provocare) și ecranul Acum cu 6;
  - bara de jos Hartă / Acum / Plan;
  - deep links `#/poi/<id>`, `#/stage/<id>`, `#/plan`, `#/now`;
  - **Food:** 8 standuri cu meniu de 3 produse, în `src/data/food.ts`. Cardul arată dacă e deschis, coada estimată (din modelul de aglomerație) și meniul. Precomanda îți arată ora de ridicare (acum + coadă + preparare + 2 min) și o pune în Plan, cu numărătoare inversă și anulare. Texas BBQ e închis până la 22:00, ca să se vadă și starea închis;
  - **Activități:** 5 jocuri, în `src/data/activities.ts`: 3 cu aruncări la țintă (3 aruncări în 10 s), Hook a Duck cu roată de puncte și un quiz de 3 întrebări. Fiecare are maximum 3 încercări și un clasament local cu 5 jucători inventați, unde apari evidențiat;
  - **About** (butonul „i” din colț): ce e real, ce e simulat, nota „Demo hackathon. Date simulate.”, atribuirea OSM și „Resetează demo”;
  - **Insights** (din About, „Insights pentru organizatori”): funnelul hartă → card → acțiune → finalizat, cu conversia, top 3 categorii deschise, toate evenimentele și un **glisor de oră demo** între 18:00 și 02:00, care schimbă scenele, cozile și Acum. Ora nu se salvează: la reîncărcare revine la 21:00;
  - atribuirea „© OpenStreetMap contributors” e vizibilă în colțul hărții;
  - evenimente numărate în store (`map_open`, `poi_open`, `reminder_set`, `challenge_start`, `challenge_complete`, `order_created`, `activity_join`, `activity_complete`, `search`, `category_filter`, `plan_open`, plus `cat:<categorie>`).
- **Desktop (de la 1200 px lățime):** 3 coloane, cum cere §9.3. În stânga e Explorează (320 px: căutare, categorii, listă), la mijloc harta (minimum 500 px), iar în dreapta (380 px) apar cardul locației, precomanda, jocul sau provocarea; dacă nu e nimic selectat, apar Acum sau Planul. Tab-urile Hartă / Acum / Plan trec în top bar, iar bara de jos și tickerul dispar. Clic pe un pin dintr-un alt tab te duce pe Hartă și deschide cardul în dreapta. Pragul e în `src/ui/useDesktop.ts`, stilurile sunt la finalul `src/styles.css`, sub `.desk`.
- Fallback fără WebGL: posterul hărții văzute de sus (`public/posters/map-fallback.webp`), cu eticheta „Hartă 2D”, apoi lista de locații; cardurile, planul și căutarea merg în continuare. Îl poți vedea pe orice dispozitiv cu `?nogl` în URL.
- **Poster:** `npm run poster` face build-ul, pornește `vite preview`, deschide `/?poster` în Chrome headless la 1200×1600 (vedere 2D, fără interfață și fără cozile estimate) și salvează `public/posters/map-fallback.webp`. Merge și fără build, cu `node scripts/make-poster.mjs --no-build`, iar `ZOOM=1400` mută camera mai departe.
- **QR:** `npm run qr` scrie `public/pitch/qr.svg` și `public/pitch/qr.gif` (GIF-ul e pentru Google Slides, care nu acceptă SVG), către linkul public; pentru alt link: `npm run qr -- <url>`. Pe desktop, QR-ul apare și în About, la „Deschide pe telefon”, ca publicul să-l scaneze direct de pe ecranul proiectat. Live: `/pitch/qr.svg` și `/pitch/qr.gif`.

- **Mod de prezentare (`?prezentare`, pentru laptop sau proiector):** în stânga, aplicația într-un telefon de 390×844 (un iframe pe `/`); în dreapta, ce primesc ceilalți, live:
  - **Tableta de la stand:** comenzile food, cu ora de ridicare și suma de încasat;
  - **Dashboard sponsor:** vizualizări, check-in-uri, stampile și codurile emise pe fiecare provocare;
  - **Organizator:** funnelul și „Trimite anunț către vizitatori” (3 anunțuri gata scrise sau text liber), care apare imediat în aplicație ca banner „Anunț de la organizator”;
  - **Flux live:** fiecare tap din telefon, cu ora demo și cui îi ajunge;
  - „Resetează demo” din colț golește tot și readuce ceasul la 21:00.
  Fără backend: aplicația trimite evenimentele pe un `BroadcastChannel` (`src/state/bus.ts`), iar panoul citește și starea salvată în `localStorage`. Merge doar în același browser (iframe sau alt tab), nu de pe un telefon real către laptop; pentru asta ar trebui un server de relay, adică backend, deci decizia lui Vlad. Codul e în `src/present/Presentation.tsx`.

- **Distribuie** pe cardul de sponsor (§4.2): share-ul nativ al telefonului, cu textul provocării și deep linkul `#/poi/<id>`; pe desktop, fără share nativ, copiază linkul. Fiecare distribuire e numărată (`share`) și apare la sponsor în modul de prezentare.
- **Anunțurile organizatorului** rămân în ecranul Acum, sub „De la organizator”, cu ora, și după ce închizi banner-ul (ultimele 3).
- **Slide-ul „Circuitul datelor”:** `public/pitch/circuit.png` (1920×1080, pentru Google Slides), regenerat cu `npm run slide` din pagina `/?slide`. Același slide se deschide în modul de prezentare, cu butonul „Circuitul datelor” (Escape îl închide). Scriptul și posterul folosesc același motor, `scripts/shot.mjs`.

## Gașca și aplicația iOS

**Ce face:** tab-ul Gașca leagă telefoanele direct, fără internet. Faci o gașcă și primești un cod de 8 caractere, pe care prietenii îl scriu la „Am un cod”. Membrii se văd pe hartă, își scriu și pot trimite „unde sunt”. Din „Mai mult” se trimite și un anunț de organizator către toate telefoanele din jur, care apare ca banner și rămâne în Acum.

**Mesaje vocale:** cu câmpul de mesaj gol, ții apăsat „Vorbește”, cel mult 10 s (`src/state/voice.ts`). Clipul e înregistrat la 24 kbit/s, deci ~30 KB la 10 s. Pleacă tot criptat, în același mesaj de chat, dar cu cel mult 3 salturi, ca să nu încarce rețeaua. La primire se redă singur dacă e mai nou de un minut; se poate opri din „Mai mult”. Clipurile nu se salvează în `localStorage`: după redeschidere apar ca „expirat”. Pe iOS, pluginul pune sesiunea audio pe difuzor.

**Cum funcționează:**
- `src/mesh/` e mesh-ul din BP Map, de tip flooding: fiecare mesaj are un id și un număr maxim de salturi, iar fiecare telefon îl retransmite o singură dată. Telefoanele păstrează ultimele mesaje și le dau mai departe la conectare.
- Mesajele găștii sunt criptate AES-256-GCM, cu o cheie derivată din cod. Anunțurile sunt publice.
- Starea găștii stă în `src/state/squad.ts` (cheie `localStorage` `nibiru-live:gasca`), iar legătura cu harta în `src/state/mesh.ts`.

**Canale prin care circulă mesajele:**

| Canal | Unde merge | Ce e |
| --- | --- | --- |
| `multipeer` | aplicația iOS | Plugin Capacitor local, Swift (`native/multipeer-mesh`), cu două căi pentru aceiași vecini. **Prin WiFi (principală):** `LanLink.swift`, Network.framework, Bonjour `_nibiru-lan._tcp`, TCP; merge pe orice rețea comună, și fără internet. **Direct (rezervă):** Multipeer Connectivity, Bluetooth și WiFi peer-to-peer, zeci de metri. Mesajele pleacă prin WiFi când există, altfel direct; dublurile se elimină după id. Rândul de sus din Gașca arată calea. |
| `tab` | orice browser | `BroadcastChannel` între tab-uri. Pentru dezvoltare: `/?profil=ana` și `/?profil=bogdan` în două tab-uri. |
| `sim` | oriunde | 3 prieteni simulați, pornit din „Mai mult”. |

Un site deschis în browser nu poate vorbi direct cu alt telefon, de aceea pentru partea fără internet e nevoie de aplicație. iPhone ↔ Android ar cere Wi-Fi Aware (iOS 26+), încă nesigur între mărci.

**Baterie:**
- Harta se redesenează doar la nevoie: 30 de cadre pe secundă în aplicație, 4 când un panou o acoperă.
- Pluginul ține ecranul aprins cât mesh-ul e pornit.
- Locația pleacă doar la o mutare de cel puțin 5 m sau o dată la 45 de secunde.

**Aplicația iOS: build și instalare (prin cablu, fără TestFlight):**
1. Instalează Xcode din App Store (Xcode 27 cere macOS Tahoe 26.6 sau mai nou), deschide-l o dată și instalează componentele iOS.
2. Rulează `npm run ios`: face build, copiază aplicația în `ios/` și deschide Xcode.
3. În Xcode: target **App**, apoi **Signing & Capabilities**. La **Team** alegi Apple ID-ul tău (merge și unul gratuit, „Personal Team”). Dacă ID-ul `ro.ybctech.nibirulive` e luat, îi adaugi un sufix.
4. Conectezi iPhone-ul prin cablu și alegi „Trust”. Pornești Developer Mode din Setări, Confidențialitate și securitate, Developer Mode (cere restart). Alegi telefonul sus în Xcode și apeși Run.
5. Doar cu Apple ID gratuit: pe telefon, Setări, General, VPN și gestionarea dispozitivelor, apoi Trust pentru dezvoltator. Build-ul ține 7 zile.

**Instalare rapidă prin cablu:** `npm run ios:install` face build, sincronizează și instalează pe toate iPhone-urile conectate (echipa e cea aleasă în Xcode).

**TestFlight** (contul de developer al lui Vlad, aplicația „Nibiru Live”, bundle `ro.ybctech.nibirulive.beta`, grupul intern „Echipa demo” primește automat fiecare build):
1. Cheia API App Store Connect (`AuthKey_<KEY_ID>.p8`, de la Vlad) stă în `~/.appstoreconnect/private_keys/`, niciodată în repo.
2. `ASC_KEY_ID=… ASC_ISSUER_ID=… TEAM_ID=… npm run ios:testflight`. Arhivează nesemnat, semnează în cloud cu cheia și urcă; numărul build-ului e data și ora. Apare în TestFlight în 10–30 de minute.
3. Dacă arhivarea dă „Interface Builder can’t determine the type of LaunchScreen.storyboard”, oprește procesele blocate: `pkill -f ibtoold`.

**Releul de pe laptop:** `npm run relay` pornește un nod în plus pe Mac (aceleași două căi), care ține mesajele și le trimite mai departe fără să le poată citi. `NIBIRU_DEBUG=1` arată fiecare invitație și legătură; `NIBIRU_LAN_ONLY=1` folosește doar WiFi-ul. Releul ascultă și WebSocket pe portul 7790 (`NIBIRU_WS_PORT` îl schimbă), pe toate interfețele: pagina de admin (`http://localhost:5173/?admin`) se conectează singură la `ws://localhost:7790` și primește tot ce trece prin releu, inclusiv mesajele păstrate; o tabletă din același WiFi poate folosi IP-ul laptopului.

**Rapoarte de crash:** cu telefonul pe cablu, `xcrun devicectl device copy from --device <UDID> --domain-type systemCrashLogs --source / --destination <dir>`; ale aplicației sunt `Retired/App-*.ips`. Lecția de pe 12 decembrie: nu opri și reporni `MCNearbyServiceBrowser` des, pentru că Multipeer cade în `_BrowserCancel`.

**Permisiuni declarate** (`ios/App/App/Info.plist`): microfon, rețea locală, serviciile Bonjour `_nibiru-mesh._tcp`/`_udp` și `_nibiru-lan._tcp`, Bluetooth și locație. Service worker-ul PWA nu pornește în aplicația nativă.

## Intranetul festivalului (ramura `feat/intranet-festival`)

Implementarea machetei lui Octavian din `docs/intranet-ui/` (U1–U6 pe telefon, A1–A3 admin). Pașii de demo sunt în DEMO.md.
- **Unde e:** `src/intranet/` (tema kitului, componentele, Acasă, Oferta, Profil, `crew/` pentru Gașcă) și `src/admin/` (Live Dashboard, Activare, Rezultate). Tailwind v4 scanează doar aceste două foldere; CSS-ul vechi stă în `@layer legacy`, ca să nu se bată cu kitul.
- **Rute:** aplicația pornește pe noul aspect; `?clasic` păstrează vechiul aspect (și modul de prezentare îl folosește); `?admin` e pagina brandului.
- **Protocol:** două tipuri noi, publice, în mesh: `offer` (de la admin, cu `rev` la fiecare schimbare de stare) și `evt` (de la telefoane, anonim: primită, vizită, conversie, oprit, prezență pe zonă). Adminul ține doar totaluri; sub 5 oameni cifra nu se arată.
- **Vizita** se verifică pe telefon: stai în poligonul terenului de padel BT (`nib-146` + `nib-147`) cât cere oferta. La demo timpul merge de 60 de ori mai repede. Când telefonul nu e chiar în festival, acceptă orice ofertă și „Merg acolo” îl mută la teren.
- **Cu aplicația închisă (iOS):** pluginul nativ `NibiruNative` (`native/multipeer-mesh/.../NibiruNativePlugin.swift`) urmărește cele 4 zone ca regiuni iOS (100 m), doar după acordul din Profil și cu localizarea pe „Întotdeauna”. Ce se întâmplă cu aplicația închisă: primești o notificare locală pentru fiecare activare, o singură dată: cele „pe rază” când intri în raza standului (regiune iOS separată, `offer:<id>`, minim 100 m), cele „zona mea” când intri în zona standului, iar cele „pentru toată lumea” la prima intrare în orice zonă după ce telefonul a aflat de ele (fără server, telefonul nu află de o lansare cât aplicația e închisă). Cu aplicația deschisă, activările pe rază dau un mesaj pe ecran când intri în rază (merge și pe web), iar o activare anunțată astfel nu mai vine și ca notificare; iar intrările se strâng pe telefon. Se trimit (cu ora lor) când redeschizi aplicația, pentru că rețeaua fără internet nu merge în fundal. Fără GPS continuu în fundal. În App Store Connect trebuie declarată locația precisă (neasociată identității). Pe iOS 17+ zonele merg prin `CLMonitor`, pe iOS 16 prin regiunile clasice. Simulatorul nu declanșează zone (le raportează „nemonitorizate”), deci intrarea în zonă cu aplicația închisă se verifică doar pe un iPhone real; restul lanțului (coada, trimiterea cu ora originală, deschiderea ofertei din notificare) e verificat în simulator.
- **Locația în aplicația iOS** vine din pluginul nativ (`geoStart`/`geoCurrent`), nu din `navigator.geolocation`, ca să apară un singur prompt de locație. Prezența trimite zona doar dintr-un fix GPS real.
- **Fluiditate:** harta 3D se încarcă după 2,5 s sau la prima intrare pe Hartă și nu mai desenează nimic cât ești pe Acasă, Gașcă sau Profil. La revenirea în aplicație după mai mult de 8 s, conexiunile directe se repornesc și se retrimit poziția și prezența.
- **Adminul „Orbita Nibiru” (iterația 1 din feedbackul din 13 decembrie):** ofertele se numesc acum activări, iar un brand poate avea o singură activare live. Live Dashboard e radarul din jurul standului: zona sau o rază de 20–500 m, femei și bărbați, vârstă pe sexe și „au interacționat cu BT”. Activare are starea goală, formularul pe un singur ecran (nume, descriere, premii, durată în minute, până la o oră sau toată ziua; public pe zonă, rază sau toată lumea, plus sex, vârstă, bani cheltuiți azi, timp în festival și alte activări azi) și, cât rulează, dashboard-ul live cu „Închei acum” și „Șterge”. Ștergerea pleacă pe mesh ca `status: 'deleted'`, iar telefoanele o scot. Rezultate arată activările încheiate și demografia celor care au fost în zonă cât au rulat. Activarea nu are buget și nu se oprește singură. Notele pe activare (live și în Rezultate) rămân în admin, pe laptop, și nu pleacă pe rețea.
- **Premii în loc de puncte:** punctele și „Timp minim la stand” au ieșit din aplicație. Activarea are un câmp liber `prize` (cel mult 200 de caractere): pe cardul din Acasă apar două rânduri, textul întreg în ecranul activării și în notificare (tăiat). Vizita contează după un prag fix, `VISIT_MIN` = 3 minute la cel mult 20 m (`src/intranet/protocol.ts`), ca „Au venit” să nu numere trecătorii de pe Promenadă. Adminul arată „Rata de venire” în locul punctelor acordate.
- **Tabul Gașcă (intranet) e o listă de conversații:** sus e cardul găștii (nume, câți sunt online, „Scrie gășcii”), dedesubt „Mesaje” cu conversațiile 1:1. Zonele găștii sunt în chatul găștii, la „Unde sunt” (tot acolo e „Ieși din gașcă”); „Mod incognito” e doar în Profil. Un utilizator are o singură gașcă.
- **Releu prin internet (al patrulea din gașcă):** `server/relay` (Node + `ws`, fără bază de date), live la `wss://nibiru-relay.azurewebsites.net` (App Service `nibiru-relay`, planul `fittrack-plan`, RG `fittrack`). Orice telefon cu internet se conectează și se abonează doar la canalele lui private (gașca și contactele, `src/mesh/transports/cloud.ts`); canalul public (activări, prezență) nu trece pe acolo. Mesajele pleacă prin mesh ca de obicei, deci un prieten fără internet ajunge la cel de departe prin telefonul care are internet, și invers. Serverul ține 3 ore ultimele 300 de mesaje pe canal, pentru cine se conectează mai târziu. Nu le poate citi (sunt criptate), dar vede id-ul canalului, numele afișat și ora. Local (`localhost`) releul e oprit; îl pornești cu `?cloud=ws://...`. Publicare: `cd server/relay && npm ci && zip -r relay.zip index.mjs package*.json node_modules`, apoi POST pe `https://nibiru-relay.scm.azurewebsites.net/api/zipdeploy` cu token AAD (`az account get-access-token`); `az webapp deploy` dă 403. Verificare: `curl https://nibiru-relay.azurewebsites.net/` → `ok <conexiuni>`.
- **Push pentru chat (iOS):** aplicația cere voie la notificări când ai prima dată o gașcă sau un contact, primește tokenul APNs (`PushHub` în pluginul nativ, `AppDelegate` îl transmite) și îl trimite releului odată cu abonarea la canale, cu felul fiecărui canal (gașcă sau 1:1). Când un mesaj de chat ajunge pe un canal, releul trimite push celor din canal care nu sunt în aplicație (socket închis sau `{away:true}` la trecerea în fundal), nu și expeditorului, cel mult o dată la 20 s pe canal. Textul e generic, pentru că serverul nu poate citi mesajul: titlul e numele afișat, corpul „Mesaj nou în gașcă” sau „Ți-a scris”. Atingerea notificării deschide chatul. Tokenurile stau în `/home/data/push.json` pe App Service. Cheia APNs (Key ID K9HW3ZDQ7K, echipa MN6LC9Z2N9) e pusă în App Service ca `APNS_KEY` (base64), `APNS_KEY_ID`, `APNS_TEAM_ID`; fișierul .p8 stă doar pe Mac în `~/.appstoreconnect/private_keys/`, niciodată în repo. Fără ele releul păstrează tokenurile, dar nu trimite nimic (`curl` arată `fara-apns`). Cu aplicația deschisă, mesajul nou apare ca banner sus (`ChatBanner`), cu numele, textul și „Mesaj direct” sau „Gașca ta”; atingerea deschide chatul, tras în sus îl închide, dispare singur după 5 s. Dreptul `aps-environment` e doar pe Release (contul personal folosit pentru instalări prin cablu nu are push); `scripts/ios-testflight.sh` semnează ad-hoc arhiva cu `App.entitlements` înainte de export, altfel exportul pierde dreptul.
- **Contacte 1:1:** „Adaugă”, „Contact nou” arată un QR sau trimite un link `?contact=NIBIRU-CONTACT|<cod>|<id>|<nume>`. Codul e o invitație de unică folosință; cine îl scanează primește un canal cu cheia derivată din cod (`pair:<cod>`, AES-GCM, `src/state/mesh.ts`) și trimite un `hello`, iar invitația se consumă. Pe telefon linkul deschide versiunea web (SWA). Mesajele 1:1 vechi din gașcă au fost mutate în conversații separate (`peer`, persist v2). Limită: un mesaj 1:1 către un membru al găștii care nu e și contact pleacă tot pe cheia găștii (ceilalți membri îl pot decripta, doar interfața îl ascunde); pentru confidențialitate reală, adăugați-vă ca contacte.
- **Interacțiunea** înseamnă că telefonul a stat la cel mult 10 m de stand (GPS) cel puțin 5, 10, 15 sau 20 de minute, cu pauze de până la 90 s. Precizia GPS e de câțiva metri; pentru 1–3 m cum cere feedbackul trebuie Bluetooth (beacon la stand), după hackathon.
- **Bani cheltuiți azi și timpul în festival** vin, în aplicația reală, din tabul Wallet și din istoricul plăților la vendori. În prototip telefonul le generează o dată pe zi (`today()` în `src/intranet/state.ts`) și trimite doar benzi: 0–50, 50–150, 150–300, 300+ lei și sub 1, 1–3, 3–6, peste 6 ore. „Alte activări azi” vine din vizitele verificate ale zilei.
- **Grupa 14–17 ani** e în filtre la cererea din feedback. Înainte de lansare e nevoie de acordul părinților pentru sub 16 ani (GDPR, art. 8; în România pragul e 16) sau de scoaterea grupei din țintire.
- **Fără date simulate:** adminul numără doar telefoanele: prezența pe zone (cu sex și grupă de vârstă, la 20 s), primirile și vizitele. Pragul de confidențialitate e 5, iar `?prag=N` îl schimbă pentru demo. `?varsta=N` fixează vârsta demo a telefonului. Conversiile nu au încă sursă reală, așa că nu apar. Pentru demo, `scripts/sim-crowd.mjs` (`npm run sim`) e o mulțime de telefoane false conectată la releu (evt cu ttl 1, deci ajung doar la admin, nu și pe telefoane); adminul folosește timestamp-ul evenimentului (cel mult 65 de minute în urmă), ca istoricul de prezență să intre în grafic.

## Integrare (§10.8)

`src/data/source.ts` are cele două interfețe pe care le leagă un pilot:

- **`DataSource`**, datele care intră: `getEvent`, `getPois`, `getStageSlots`, `getChallenges`, `getFoodStands`, `getLeaderboard`. `DemoDataSource` le citește din `src/data`, cu 150–300 ms latență simulată. `NibiruDataSource` e stub: fiecare metodă refuză cu un mesaj care trimite aici.
- **`EventSink`**, evenimentele care ies: fiecare `track()` din store trimite `{ name, poiId, detail, clock, ts }`. Implicit merg doar pe canalul local (modul de prezentare). Dacă setezi `VITE_EVENTS_URL` la build, merg și prin `navigator.sendBeacon` la acel URL, ca JSON. Fără date personale: doar numele evenimentului, locația și ora.

Pașii pentru integrarea reală:

1. Nibiru expune locațiile, programul și cozile; `NibiruDataSource` le mapează pe tipurile `Poi`, `SetSlot`, `FoodStand`.
2. UI-ul citește acum datele sincron, din import. Pentru date live, store-ul le încarcă o dată la pornire din `DataSource` și le ține în memorie; ecranele rămân la fel.
3. Un endpoint care primește evenimentele (`VITE_EVENTS_URL`) și le trimite mai departe către tableta standului, dashboard-ul sponsorului și insights-ul organizatorului. Modul de prezentare arată exact aceste trei ecrane.
4. Anunțurile organizatorului vin pe același drum, invers (în demo: `BroadcastChannel`; la festival: polling sau server-sent events).

## Ce lipsește (următorii pași, din spec)

1. Video de backup de 3 minute (§5.3), înregistrat cu o zi înainte, cu fluxul de pitch și vocea voastră.
2. Test pe telefon real (iPhone și Android).

## Abateri de la spec (de confirmat cu Vlad)

- **Stack:** React 19, React Three Fiber, three 0.187, Vite 8 și npm, în loc de React 18, Three.js 0.174 cu clasa `MapWorld`, Vite 6 și pnpm. Motorul vine din BP Map și e deja optimizat pe telefoane.
- **Camera** e în perspectivă, nu ortografică.
- **Categoriile:** 10 categorii de pini în stilul hărții Nibiru, în loc de cele 5 din §7.7.
- **Datele** stau în `src/data`, ca import, nu în `public/data`. `DataSource` nu are `getZones` (zonele vin din snapshot-ul hărții, nu sunt date separate) și are în plus `getChallenges` și `getFoodStands`.
- **§2.1 din spec se contrazice** (copiere de asset-uri și cod Nibiru). Am preluat doar date: geometrie, nume, descrieri. Nu am preluat cod, mesh-uri, texturi sau logouri.
- **Sponsorii și premiile:** brandurile sunt cele de pe harta Nibiru (Takis, Lidl, Red Bull, eMAG, Oppo, BT, Sprite, Essence). Premiile, codurile, meniurile și prețurile de la standurile de food sunt inventate și trebuie confirmate de Vlad înainte să arătăm demo-ul unui sponsor.
- **Aplicație nativă iOS și a doua cheie `localStorage`** (`nibiru-live:gasca`): spec-ul cere doar web, fără backend. Gașca rămâne fără backend, dar partea fără internet merge doar din aplicația iOS.
- **Iconițele aplicației** (`public/icons`) sunt încă cele din BP Map.

## Cum rulezi

```bash
npm install
npm run dev
npm run build
npm test            # verificarea datelor + teste unitare (Vitest, sub o secundă)
npm run slide       # regenerează public/pitch/circuit.png
npm run ios         # build + sincronizare în ios/ + deschide Xcode (cere Xcode instalat)
npm run ios:install # instalează pe iPhone-urile legate prin cablu
npm run relay       # releul de pe laptop (Multipeer + WiFi)
npm run screens     # exportă toate ecranele în exports/ (PNG, PDF, zip) pentru designer
npm run test:e2e    # build + fluxul de demo în Chrome, pe mobil (390×844) și desktop (1440×900), plus modul de prezentare
```

- **Verificarea datelor** (`src/data/validate-data.test.ts`, rulează și singură cu `npm run validate`) iese cu cod 1 dacă: ID-urile se repetă, o categorie nu există, o locație e în afara hărții, două sloturi se suprapun pe aceeași scenă, o provocare, un stand sau o activitate trimite la o locație inexistentă, un meniu nu are 3 produse cu prețuri plauzibile, un quiz are răspunsul greșit indexat, sau un text demo are emoji ori linie de dialog. Rulează-o după orice schimbare în `src/data`.
- **E2E** (`e2e/demo.spec.ts`, Playwright cu Chrome-ul instalat, fără descărcare de browser): fluxul din DEMO.md (Main Stage și reminder, roata Takis cu NIBIRU-10, precomanda la August Rumenit, quiz-ul de la Art Area, Planul, persistența după refresh și zero erori în consolă), plus deep link, fallback-ul fără WebGL și layoutul (fără scroll orizontal; 3 coloane pe desktop). Nu apasă pe canvas, folosește căutarea și lista.
- Verificarea a prins o problemă reală: „Parking 1” era la 682 m nord, în afara limitelor hărții, deci camera nu putea ajunge la el. Limita e acum la 780 m (`BOUNDS` în `src/data/layout.ts`).
