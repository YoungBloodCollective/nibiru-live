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

## Dacă ceva nu merge

| Problemă | Ce faci |
| --- | --- |
| Internetul cade | Pornești video-ul de backup și povestești peste el. Sau build-ul local: `npm run build && npx vite preview`, pe laptop. |
| Harta 3D nu pornește pe telefon | Aplicația trece singură pe posterul 2D și lista de locații; fluxul merge din listă. Ca să arăți asta intenționat: `?nogl` la finalul linkului. |
| Roata a fost deja învârtită | Resetează demo-ul din „i”. Doar primul spin e câștigător garantat. |
| Ora nu mai e 21:xx (demo-ul a stat deschis mult) | Reîncarcă pagina. Sau Insights, **Înapoi la 21:00**. |
| Apare „Versiune nouă a hărții.” | „Mai târziu”. Nu actualiza în timpul demo-ului. |
| Telefonul principal moare | Telefonul de rezervă, cu hotspot, are linkul deja deschis și demo-ul resetat. |

## Ce e simulat (de spus dacă întreabă juriul)

Harta, clădirile, aleile și cele 180 de locații sunt reale, din nibiru.net/harta. Programul, artiștii, cozile, premiile, codurile, meniurile și prețurile sunt inventate pentru demo. Totul rulează în browser, fără backend și fără date personale.
