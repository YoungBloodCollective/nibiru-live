# DEMO

Scriptul pentru demo-ul de 3 minute (spec §5). Fiecare pas de mai jos e acoperit de testul `e2e/demo.spec.ts`, așa că, dacă `npm run test:e2e` e verde, fluxul merge.

- Link: https://lively-sand-0e86efa0f.5.azurestaticapps.net
- QR pentru slide: `/pitch/qr.svg` (sau `/pitch/qr.gif` pentru Google Slides)
- Slide-ul „Circuitul datelor”: `/pitch/circuit.png` (1920×1080), sau butonul „Circuitul datelor” din modul de prezentare
- Telefon: pe verticală, luminozitatea la maximum, fără mod economic, notificările oprite.

## Înainte de fiecare repetiție

1. Deschide linkul pe telefonul de demo.
2. Butonul „i” din colțul de sus, apoi **Resetează demo** și confirmi. Planul, codurile, comenzile și scorurile se șterg.
3. Reîncarcă pagina. Ceasul demo pornește de la **21:00**: Main Stage are „Nova Kid până la 22:00”, urmat de „Supernova Club la 22:15”.
4. Lasă harta pe vederea inițială (butonul cu casa, dacă ai mișcat-o).

## Fluxul

### 0:00–0:20, deschidere

Pe ecran: harta 3D a venue-ului, pinii pe categorii, tickerul cu 3 sugestii sub bara de filtre și bara de jos cu Hartă / Acum / Plan.

> „Nibiru are 182 de locații pe hartă. Vizitatorul are însă o singură întrebare: ce fac acum? Am construit un strat peste harta voastră care răspunde la asta.”

### 0:20–0:50, scena

1. Tap pe pinul **Main Stage** (sau pe „Main Stage: Nova Kid până la 22:00” din ticker).
2. Cardul arată ACUM: Nova Kid până la 22:00 și URMEAZĂ: Supernova Club la 22:15, plus aglomerația din fața scenei.
3. Tap pe **Pune reminder · Supernova Club**. Toast: „Reminder setat pentru 22:15.”

> „Nu mai pierzi intrarea. Harta știe ce se întâmplă pe scenă și îți pune reminder.”

### 0:50–1:30, sponsorul

1. Închide cardul (X). Tap pe **Explorează**, scrie „takis”, tap pe **Takis**. Alternativ, pinul Takis de pe hartă (sponsor, cu stea).
2. Cardul arată provocarea „Roata Takis” și premiul „10% reducere”.
3. Tap pe **Începe provocarea**. Check-in-ul durează o secundă, apoi apare roata.
4. Tap pe **Învârte**. Primul spin câștigă mereu: „10% reducere”, cod **NIBIRU-10**.
5. Tap pe **Am înțeles**.

> „Sponsorul nu mai primește doar o impresie. Primește un check-in, o acțiune și un lead. Iar vizitatorul primește un motiv să intre.”

### 1:30–2:00, food

1. Explorează, scrie „august”, tap pe **August Rumenit**.
2. Cardul arată că e deschis, coada estimată și meniul de 3 produse.
3. Tap pe **Precomandă**, „+” la un produs, apoi **Confirmă comanda**. Toast: „Comandă confirmată. Ridici la 21:xx.”

> „Coada devine predictibilă. Omul comandă, vine la ora potrivită, standul are un vârf mai mic.”

### 2:00–2:30, planul

1. Tap pe **Plan** în bara de jos.
2. Se văd: reminderul la Supernova Club, codul NIBIRU-10, comanda la August Rumenit cu numărătoarea inversă.
3. Opțional, dacă e timp: o activitate (Explorează, „art area”, **Joacă**, quiz-ul de 3 întrebări), ca să apară și scorul în Plan.

> „Tot ce a făcut vizitatorul este într-un plan simplu. Nu un cont nou, nu o app nouă. Doar harta care devine utilă.”

### 2:30–3:00, închidere

Slide cu cifrele (4 tipuri de POI, 1 motor, 0 backend, integrare în harta existentă, pilot: 3 sponsori, 5 standuri food, 1 festival) și QR-ul către link.

Dacă juriul întreabă de măsurare: „i”, apoi **Insights pentru organizatori**. Arată funnelul hartă → card → acțiune → finalizat și conversia. Glisorul de oră demo (18:00–02:00) arată cum se schimbă scenele, cozile și sugestiile.

## Pe laptop / proiector

- Pe un ecran de cel puțin 1200 px lățime, aplicația trece pe 3 coloane: Explorează în stânga, harta la mijloc, cardul sau planul în dreapta. Fluxul e același; în loc de „Explorează” cauți direct în stânga.
- About arată și QR-ul, la „Deschide pe telefon”, ca publicul să încerce în timp ce vorbești.

## Modul de prezentare: cum arătăm comunicarea

Link: https://lively-sand-0e86efa0f.5.azurestaticapps.net/?prezentare, pe laptop, pe proiector, la cel puțin 1280 px lățime.

În stânga e telefonul vizitatorului, pe care dai clic ca pe un telefon. În dreapta sunt ecranele celorlalți: tableta standului, dashboard-ul sponsorului, organizatorul și fluxul live. Fiecare tap din telefon apare în dreapta în aceeași secundă. Testul `e2e/prezentare.spec.ts` acoperă pașii de mai jos.

Înainte: **Resetează demo** din colțul din dreapta sus.

Fluxul e același ca pe telefon, doar că, după fiecare pas, arăți spre dreapta:

1. **Takis**, roata, NIBIRU-10. În dreapta: „Check-in la Takis”, apoi „Cod emis la Takis: NIBIRU-10”, iar dashboard-ul sponsorului arată 1 check-in și codul.
   Opțional, **Distribuie** pe cardul Takis: în dreapta apare „Distribuit: Takis”.
   > „Asta vede Takis: nu impresii, ci check-in-uri, coduri emise și distribuiri, în timp real.”
2. **August Rumenit**, precomandă. În dreapta, pe tableta standului, apare comanda, cu ora de ridicare și suma.
   > „Standul știe ce vine și când. Pregătește comanda înainte să se facă coadă.”
3. La organizator, apasă **„Main Stage începe cu 15 minute mai târziu.”**. Anunțul apare imediat pe telefon, sus.
   > „Și invers: organizatorul vorbește cu toți vizitatorii, din același loc, fără SMS și fără app nouă.”
   Anunțul rămâne și în **Acum**, la „De la organizator”, după ce îl închizi.

Dacă juriul întreabă cum circulă datele: butonul **Circuitul datelor** din colț deschide slide-ul (Escape îl închide). În demo, mesajele circulă local, în browser (nota din colțul fluxului live spune asta). La festival trec prin API-ul hărții Nibiru: pilotul leagă două interfețe, DataSource și EventSink. Pe un telefon real, separat de laptop, panoul nu primește nimic: de aceea partea asta se arată pe proiector.

## Gașca fără internet: 3 iPhone-uri

Aplicația iOS (TestFlight „Nibiru Live”, vezi HANDOFF.md) leagă telefoanele pe două căi, în paralel:
- **Prin WiFi (calea principală):** toate telefoanele pe aceeași rețea WiFi, chiar și **fără internet**. Se găsesc și se leagă prin router, oriunde e semnal. La festival: WiFi-ul organizatorului, fără ieșire la internet.
- **Direct (rezerva):** când nu e nicio rețea, telefoanele se leagă între ele prin Bluetooth și WiFi direct, pe zeci de metri, iar mesajele sar din telefon în telefon.

Rândul de sus din Gașca arată calea: „2 telefoane conectate prin WiFi”, „direct” sau amestecat („1 prin WiFi, 1 direct”).

**Locația e live:** aplicația urmărește GPS-ul continuu și îl curăță cu un filtru Kalman (ține poziția și viteza, ignoră salturile izolate). Fiecare poziție pleacă împreună cu viteza, iar telefonul prietenului mută pinul singur între două mesaje. Un mesaj nou pleacă doar când pinul de la prieten ar greși cu peste 2,5 m sau când schimbi direcția, cel mult o dată pe secundă, plus un semn la 15 secunde când stai pe loc. În afara festivalului (ca la demo), aplicația te pune la intrare, sau unde apeși „Sunt la …”, și de acolo îți mută pinul exact cât te miști în realitate. La prima pornire iOS cere voie pentru locație: **Permite cât folosești aplicația**.

**Înainte (o singură dată):**
- Pe toate 3: ultima versiune din TestFlight, deschisă o dată. La „Nibiru Live vrea să găsească dispozitive din rețeaua locală” alegeți **Permite**.
- Pe toate 3: comutatorul de silențios **oprit** și volumul sus. La primul „Vorbește” alegeți **Permite** pentru microfon.
- Pe toate 3: **modul avion** pornit, apoi WiFi pornit și conectat la **aceeași rețea**. Dacă rețeaua are internet (de exemplu cea a concursului), tăiați-l doar pe telefoane: Configurări, Wi-Fi, (i) lângă rețea, Configurare DNS, Manual, ștergeți serverele, adăugați `127.0.0.1`, Salvează. Înapoi: Configurare DNS, Automat. Nu folosiți rețele de oaspeți (blochează legătura între dispozitive).
- Telefonul A face gașca (Gașca, numele, „Fă o gașcă nouă”). B și C intră cu codul („Am un cod”).
- Fiecare apasă alt „Sunt la …” (A: Main Stage, B: Dome Stage, C: Krust), ca să apară în locuri diferite pe hartă.
- Pe A, în Safari, un tab deschis cu google.ro (ca să arătați că nu se încarcă).
- Faceți cel puțin 2 repetiții în sala reală și filmați una reușită, ca video de rezervă.

**Proiecția:** telefonul A, legat cu **cablul** la Mac. QuickTime, Fișier, Înregistrare film nouă, apoi alegeți iPhone-ul din săgeata de lângă butonul roșu. Nu AirPlay. B și C îi țin doi colegi, **în colțuri opuse ale sălii** (prin WiFi distanța nu contează, cât timp e semnal).

**Pe scenă (60–90 de secunde):**
1. Pe A, pe proiector, deschideți tabul din Safari: pagina nu se încarcă.
   > „Suntem la festival, 50.000 de oameni, rețeaua mobilă a căzut. Internet nu e.”
2. Pe A, în Gașca, sus scrie „2 telefoane conectate prin WiFi”. B, din capătul sălii, scrie „Unde sunteți?”. Mesajul apare pe A și C în 1–2 secunde.
   > „Telefoanele se găsesc prin WiFi-ul festivalului, fără internet. Nimic nu iese din sală.”
3. C apasă „Sunt la Main Stage”, apoi „Trimite unde sunt”. Pe A, pinul lui C se mută pe hartă; „Lângă Main Stage” din mesaj duce acolo.
   > „Criptat cu codul gășcii: doar gașca poate citi, nici routerul, nici organizatorul.”
   C pornește spre colțul celălalt al sălii: pe A, pe proiector, pinul lui C se mișcă pe hartă odată cu el.
4. Pe B, cu câmpul de mesaj gol, **ține apăsat „Vorbește”**, spune „Ne vedem la Main Stage în 5 minute” și dă drumul. Vocea se aude singură pe A și C (ca la stație).
   > „Walkie-talkie, fără semnal.”
5. (Rezerva) B și C vin lângă A și opresc WiFi-ul (Control Center), Bluetooth pornit. Rândul de sus trece pe „direct”. A scrie „Suntem la Krust”: mesajul ajunge tot.
   > „Și dacă pică și WiFi-ul, telefoanele vorbesc direct între ele.”
6. Pe A, „Mai mult”, apoi „Mod organizator”: un anunț. Apare ca banner pe B și C.
   > „Și organizatorul ajunge la toată lumea, chiar și fără semnal.”

**Laptopul ca releu (opțional).** Pe laptop, conectat la aceeași rețea: `npm run relay`. Laptopul intră în rețea ca un nod în plus, ține mesajele pentru cine lipsește și le trimite mai departe fără să le poată citi. În terminal se vede fiecare telefon conectat (prin WiFi sau direct) și fiecare mesaj trimis mai departe, bun de pus pe proiector.

**Închidere:** „Internetul când e, gașca când nu e. Festivalul are deja WiFi; noi îl facem să meargă și fără internet.”

**Ce spunem cinstit, dacă întreabă juriul:** merge cât aplicația e deschisă (iOS o oprește în buzunar); prin WiFi merge oriunde ajunge rețeaua festivalului, fără internet; fără WiFi, legătura directă are zeci de metri și mesajele sar din telefon în telefon.

## Intranetul festivalului (activări, premii, gașca pe zone)

Aplicația pornește acum pe noul aspect: patru file jos (Acasă, Gașcă, Hartă, Profil). Vechiul aspect rămâne la `?clasic`. Adminul brandului e la `/?admin`, pe laptop.

**Pregătire:**
- Pe laptop: `npm run dev`, apoi `npm run relay` în alt terminal. Deschide `http://localhost:5173/?admin`. Pagina se leagă singură de releu (`ws://localhost:7790`), iar releul o leagă de telefoane prin WiFi.
- Pe telefoane: aplicația din TestFlight, toate pe aceeași rețea WiFi cu laptopul. În Gașcă: „Pornește locația”, apoi gașca nouă (QR) sau codul.
- Fără telefoane: deschide în același browser `/?admin` și `/?profil=ana` în două taburi. Se văd între ele.
- Vârsta din profilul demo e aleasă la întâmplare între 18 și 31 de ani. Cu `?varsta=16` telefonul intră în grupa 14–17.

**Pe scenă:**
1. Adminul, „Activare”, „Creează activare nouă”: „Meci de padel cu BT”, premiile („Tricou BT și o cafea…”), zona mea, „Lansează activarea”, apoi „Lansează acum”. Pagina devine dashboard-ul live: câți sunt la 20 m de stand, câți au primit notificarea, câți au venit. Live Dashboard arată radarul din jurul standului.
   > „Brandul vede doar zone și totaluri. Sub 5 oameni nu primește nicio cifră.”
2. Pe telefon apare activarea în Acasă, cu premiile pe card (cel mult două rânduri). „Vezi activarea” arată textul întreg, iar „Arată-mi drumul” desenează traseul până la terenul de padel BT.
3. Telefonul stă la teren. Vizita contează după 3 minute la cel mult 20 m; la demo timpul merge de 60 de ori mai repede, deci trec în 3 secunde.
4. Vizita e verificată: apare „Ai fost la BT. Premiile le primești la stand.”, cardul trece pe „Ai fost”, vizita intră în Profil, iar în admin „Au venit” crește cu unu. „Închei acum” mută activarea în „Rezultate”, cu demografia celor care au fost în zonă.
   > „Nu scanezi nimic. Telefonul confirmă vizita, iar brandul vede doar totalul.”

**Ce e real:** toate cifrele din admin vin de la telefoane: câți sunt în zonă, sex și vârstă, cine a primit oferta, cine a venit. Nu mai e nimic simulat. Sub 5 oameni adminul arată „—”; pentru demo-ul cu 3 telefoane deschideți adminul cu `?prag=1` (de exemplu `https://nibiru-admin.ybctech.ro/?prag=1`). Conversiile (plata cu brățara) nu există încă, așa că adminul nu le mai arată.

**Mulțime simulată, separat de admin:** cu releul pornit, `npm run sim` pornește 180 de telefoane false care vorbesc exact protocolul telefoanelor adevărate: prezență pe zone cu sex, vârstă, distanța față de stand, banii cheltuiți azi și timpul în festival la 20 s, „primită” când vine o activare, iar o parte pornesc spre teren și trimit vizita după minutele cerute. Trimite și ultima oră de prezență, ca graficul din Live să fie plin. Deschide adminul înainte; dacă l-ai deschis după, apasă Enter în terminalul simulatorului și retrimite ora. Opțiuni: `--oameni=300`, `--releu=192.168.1.20`, `--fara-istoric`. Adminul nu știe că sunt simulate; oprești cu Ctrl+C.

**Ce rămâne de demo:** sexul și vârsta fiecărui telefon sunt alese la întâmplare la prima pornire. Când telefonul nu e chiar în festival, poziția pornește de la intrare și „Merg acolo” îl mută la teren, ca demo-ul să meargă din sală.

## Conversații 1:1 (intranet)

1. Pe telefonul Anei: Gașcă, „Adaugă”, „Contact nou”. Apare QR-ul ei.
2. Pe telefonul lui Radu: Gașcă, „Adaugă”, „Contact nou”, „Fotografiază codul lui”, apoi scanează QR-ul Anei. Se deschide conversația, iar la Ana apare în „Mesaje”.
3. Fără cameră: Ana apasă „Trimite linkul”, iar Radu deschide linkul.
   > „Mesajele 1:1 au cheia lor. Nici gașca, nici organizatorul nu le pot citi.”

## Al patrulea din gașcă (prin internet)

1. Trei telefoane din gașcă sunt pe același WiFi. Unul singur are internet (date mobile).
2. Al patrulea e departe, are internet și e în aceeași gașcă.
3. Cine e pe WiFi fără internet scrie în gașcă: mesajul ajunge la al patrulea prin telefonul cu internet. Răspunsul lui vine înapoi pe același drum.
   > „Ajunge să aibă unul singur internet. Ceilalți intră în conversație prin el, iar mesajele rămân criptate tot drumul.”

## Dacă ceva nu merge

| Problemă | Ce faci |
| --- | --- |
| Internetul cade | Pornești video-ul de backup și povestești peste el. Sau build-ul local: `npm run build && npx vite preview`, pe laptop. |
| Harta 3D nu pornește pe telefon | Aplicația trece singură pe posterul 2D și lista de locații; fluxul merge din listă. Ca să arăți asta intenționat: `?nogl` la finalul linkului. |
| Roata a fost deja învârtită | Resetează demo-ul din „i”. Doar primul spin e câștigător garantat. |
| Ora nu mai e 21:xx (demo-ul a stat deschis mult) | Reîncarcă pagina. Sau Insights, **Înapoi la 21:00**. |
| Apare „Versiune nouă a hărții.” | „Mai târziu”. Nu actualiza în timpul demo-ului. |
| Gașca: „Caut telefoane în apropiere” rămâne pe un iPhone | Verificați că e pe **aceeași rețea WiFi** ca ceilalți și că Bluetooth e pornit. Setări, Nibiru Live, „Rețea locală” activat. Închideți și redeschideți aplicația pe telefonul respectiv. |
| Gașca: aproape merge, la distanță nu | Rețeaua blochează legătura între dispozitive (rețea de oaspeți sau de firmă). Folosiți alt router sau stați la câțiva metri: merge direct. |
| Gașca: telefoanele nu se văd deloc pe scenă | „Mai mult”, apoi „Prieteni simulați”: apar 3 prieteni falși care se mișcă și răspund. Fluxul se arată la fel, pe un singur telefon. |
| Telefonul principal moare | Telefonul de rezervă, cu hotspot, are linkul deja deschis și demo-ul resetat. |

## Ce e simulat (de spus dacă întreabă juriul)

Harta, clădirile, aleile și cele 180 de locații sunt reale, din nibiru.net/harta. Programul, artiștii, cozile, premiile, codurile, meniurile și prețurile sunt inventate pentru demo. Totul rulează în browser, fără backend și fără date personale.
