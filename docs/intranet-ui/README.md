# Intranetul festivalului: mock UI și context

_12 decembrie 2026 · de la Octavian, pentru Edi · kit „Nibiru kit” v2_

Aici e interfața pe care vrem s-o prototipăm cap-coadă în `nibiru-live`: nouă ecrane, cu toate stările lor, în română și engleză. E doar UI: nimic din folderul acesta nu intră în build și nu schimbă aplicația.

Cum se leagă de codul din repo scrie în [IMPLEMENTARE.md](IMPLEMENTARE.md).

## Ce e în folder

| Folder | Ce e |
|---|---|
| `mock/` | Mock-ul: HTML static, fără build. `index.html` e vizualizatorul. |
| `handoff/` | Pachetul de pornire: brieful pe ecrane, kitul (tokeni, componente, tipare) și regulile. |
| `tools/build_map.py` | Generează `mock/map-data.js` din `src/data/nibiru.json`. |

## Cum îl deschizi

```bash
python3 -m http.server 4357 --directory docs/intranet-ui/mock
```

Apoi `http://localhost:4357`. Din bara din stânga alegi ecranul, starea și limba; „Toate” pune toate stările unui ecran una lângă alta. Un ecran singur se deschide cu `screen.html#u3-list-ro` (ecran, stare, limbă).

La U2 se poate apăsa: „+ Nouă” deschide fereastra cu numele, „Creează gașca” duce la pagina găștii, iar o atingere în afara ferestrei o închide. Legăturile sunt elemente cu `data-go="stare"`.

Are nevoie de internet: Tailwind, pictogramele Lucide și fonturile vin de pe CDN.

## Ecranele

Două suprafețe, niciodată amestecate pe același ecran:

- **User**: telefon (393 × 852), temă întunecată, `data-theme="dark"`.
- **Admin**: laptop sau tabletă (1280), temă luminoasă, `data-theme="light"`.

| Ecran | Ce face omul | Stări |
|---|---|---|
| U1 · Intrare și acord | Pornește locația sau refuză, știind ce pierde | prima deschidere, acceptat, refuzat, fără rețea, se trimite când revii |
| U2 · Fă-ți gașca | Intră într-o gașcă sau face una nouă | fără gașcă, gașcă nouă (fereastra cu numele), pagina găștii doar cu tine (goală, cu cod QR), pagina găștii cu oameni, cod de bilet greșit, fără rețea, se trimite când revii |
| U3 · Gașca pe zone | Vede în ce zonă e fiecare | listă, hartă, gașcă goală, eu în incognito, prieten în incognito, prieten în afara rețelei, eu în afara rețelei, se trimite când revii |
| U4 · Chat | Scrie găștii din două atingeri | grup, unu-la-unu, în așteptare fără rețea, eșuat cu reîncercare |
| U5 · Ofertă primită | Decide dacă merge la stand | card în Acasă, pagina ofertei (activă, expirată, buget terminat, deja folosită), oferte oprite, generică, fără rețea, se trimite când revii |
| U6 · Stele primite | Vede câte stele are și de ce | cu istoric, prima recompensă, sold zero, fără rețea, recompensă în așteptare |
| A1 · Activarea live | Vede dacă activarea merge | live, încă fără date, grup prea mic, date mai vechi de un minut, rețea pierdută |
| A2 · Ofertă nouă | Trimite o ofertă corectă din prima | completată, confirmare în pagină, public „toată lumea”, sub pragul minim, limită de notificări, buget insuficient, trimisă |
| A3 · Rezultatul ofertei | Vede dacă oferta a adus oameni | în curs, abia trimisă, încheiată, oprită la buget |

## Firul demo-ului

Adminul trimite oferta → sistemul o livrează → userul o primește ca un card în Acasă → merge la stand → sistemul verifică vizita după minutele din ofertă, fără scanare → stelele ajung pe brățară → adminul vede vizitele verificate urcând → conversia (simulată) apare în rezultat.

## Reguli care nu se negociază

- Punctele se numesc **stele**.
- Locația e la nivel de zonă, niciodată punct exact.
- Adminul vede doar totaluri. Când grupul e prea mic, cifra nu se afișează.
- Sub 16 ani nu intră.
- Pe admin, rozul nu e niciodată text pe alb.
- Fără sigla Nibiru și fără sigle de brand: numele se scriu ca text.
- Fiecare ecran user are stare pentru „fără rețea” și „se trimite când revii”.
- Conversiile sunt simulate în demo și etichetate ca atare.
- Texte în română și engleză din prima.

## Decizii luate la review (12 dec), peste brief

Brieful din `handoff/brief/ui-brief-ecrane.md` a rămas cum a fost scris. Unde diferă de mock, **mock-ul câștigă**:

- **Brandul din exemplu e BT**, cu oferta „Participi la meciul de padel organizat de BT și primești 50 de stele”. Terenurile de padel și standul BT există în `nibiru.json` (`nib-146`, `nib-147`, `nib-148`).
- **Oferta vine ca un card în Acasă**, nu pe Hartă. De acolo se deschide pagina ofertei, cu o bucată de hartă.
- **Harta** e cea din acest repo, redesenată neutru, în griuri. În pagina ofertei doar locul ofertei e colorat.
- **Gașca**: acțiunea principală e „Intră în gașcă” (numele găștii sau poză cu codul ei). Gașca nouă e butonul „Nouă” din dreapta sus: popup cu numele, apoi cod QR al găștii. Membrii se pot adăuga și după codul sau poza biletului. Pagina găștii arată oamenii din ea, fiecare cu starea lui: în gașcă, nou intrat, în așteptare (adăugat după bilet, dar n-a deschis încă aplicația).
- **Fără „ne vedem aici”** și fără setarea de locație cu trei opțiuni. În loc e un comutator **Mod incognito**; implicit ești vizibil pentru gașca ta.
- **Chat**: titlul e numele găștii, iar fiecare om are culoarea lui.
- **Profil**: pagină de profil clasică, cu avatar, stele, setări și o intrare spre locurile unde cheltui stelele.
- **Admin**: „Retargetare” în loc de „au trecut și n-au cumpărat”, filtre demografice (sex, vârstă) și „Conversii” în loc de „Au cumpărat”.
- **Ton**: pentru festivalieri contează comunicarea, nu confidențialitatea. Despre ce se vede e un singur rând scurt.

## Ce e doar de mock

- Toate cifrele, numele prietenilor, gașca „Astronauții”, oferta BT și ofertele din tabel.
- Codul QR e un desen: nu se scanează.
- Pagina Acasă e compusă din tiparele kitului (ofertă, carusel de afișe, trei carduri de acțiune). Nu am avut o captură a paginii reale.
- Bara de jos are patru file (Acasă, Gașcă, Hartă, Profil). Filele reale ale aplicației Nibiru nu le știm.
- „Promenadă” ca zonă a terenului de padel nu e verificată pe hartă.

## Deschise

1. De unde se deschide chatul. Presupunere: din Gașca, din butonul din antet sau atingând un prieten.
2. Oferta generică nu dă stele celor fără locație. Presupunere.
3. De unde știm vârsta (pentru „sub 16 ani” și pentru filtrul demografic).
4. Pragul sub care o cifră nu se mai afișează pe admin.
5. Pagina „Unde le cheltui” din Profil: există doar butonul spre ea.
6. Numele produsului. „Orbit” e doar nume de lucru; în mock scrie „Intranetul festivalului”.
