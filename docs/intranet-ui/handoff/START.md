# Start: demo „intranetul festivalului” (Nibiru)

_Pachet pentru o sesiune de cod · 12 dec 2026 · kit v2, identic cu versiunea publicată `1797094556-531b`_

## Ce construiești
Nouă ecrane de demo, în două suprafețe:

- **User** · telefon, temă întunecată, în aplicația Nibiru: U1–U6.
- **Admin** · laptop sau tabletă, temă luminoasă, stil dashboard: A1–A3.

Ce e pe fiecare ecran stă în `brief/ui-brief-ecrane.md`. Nu adăuga ecrane, conținut sau stări în afara lui.

## Citește în ordinea asta
1. `brief/ui-brief-ecrane.md`: ecranele, personele, deciziile.
2. `kit/README.md`: regulile kitului (suprafețe, culoare, tipografie, formă).
3. `reguli/reguli-nibiru-kit.md`: decizii, probleme cunoscute, ce nu e verificat.
4. `kit/components/<Nume>/README.md` și `preview.html`, pentru fiecare piesă din rândul „Din kit” al ecranului la care lucrezi.

## Kitul, pe scurt
- Bază: shadcn/ui new-york-v4 + Tailwind v4. `kit/theme/globals.css` înlocuiește `globals.css` al proiectului.
- `data-theme="dark"` = user (implicit). `data-theme="light"` = admin. Atributul stă pe rădăcina ecranului.
- Componentele shadcn se adaugă cu `shadcn add`. Ce diferă față de stock e scris în README-ul fiecăreia.
- Tiparele (TabBar, OfferCard, AdminShell și restul) există doar ca HTML de referință în `preview.html`, cu clase Tailwind. Le transcrii în componente; nu le redesenezi.
- `kit/tokens.json` e sursa. `globals.css` e generat din el.
- Pictograme: Lucide. Font: Inter; Geist Mono doar pentru coduri pe admin.
- `kit/design-system.json`, `kit/components/bundle.css` și `kit/components/Cover/` țin de pagina kitului de pe claude.ai. Nu intră în aplicație.

## Reguli tari
- Un ecran aparține unei singure suprafețe.
- Pe admin, rozul nu e niciodată text pe alb.
- Fără sigla Nibiru. Numele se scrie ca text.
- Nimic din Edge 33 sau din alt design system.
- Punctele se numesc **stele**.
- Locația e la nivel de zonă, niciodată punct exact.
- Fiecare ecran user are stare pentru „fără rețea” și „se trimite când revii”.
- Adminul vede doar totaluri. Când grupul e prea mic, cifra nu se afișează.
- Cumpărăturile sunt simulate în demo și etichetate ca atare.
- Harta e placeholder. Modelul 3D vine separat, de la Octavian.
- Texte în română și engleză din prima.

## Cuvinte
În `kit/README.md` și în `reguli/` apar „participant”, „brand” și „puncte”. Înseamnă user, admin și stele. Unde un text mai vechi contrazice `brief/ui-brief-ecrane.md`, brieful câștigă.

## Cadru
Brieful de ecrane trimite la `briefs/ui-brief-demo.md`, care nu e în pachet. Ce contează din el e aici.

**Firul demo-ului:** adminul trimite oferta → sistemul o livrează → userul o primește → merge la stand → sistemul verifică vizita → stelele ajung pe brățară → adminul vede vizitele verificate urcând → userul cumpără → adminul vede rezultatul.

**Ce face sistemul singur:**
- numără telefoanele din zonă;
- livrează oferta publicului ales;
- verifică vizita după minutele fixate de brand în ofertă (nu se scanează și nu se atinge nimic);
- pune stelele pe brățară;
- leagă cumpărarea de vizită, pe loc.

**Limite:**
- Adminul trimite oferta direct, în limitele organizatorului. Limita principală e numărul de notificări.
- Userul poate opri ofertele și păstrează chatul.
- Configurarea activării (zonă, recompensă, buget, program), panoul organizatorului și vocea live nu intră în demo.

## Deschise: nu inventa, întreabă
1. Chat: de unde se deschide. Presupunere: din Gașca, nu din bara de jos.
2. Oferta generică nu dă stele celor fără locație. Presupunere.
3. De unde știm vârsta (sub 16 ani nu intră).
4. Framework (Next.js, Vite sau altul) și dacă user și admin sunt o aplicație cu două zone sau două aplicații.
5. Numele produsului. „Orbit” e doar nume de lucru.

## Primul pas
`kit/theme/globals.css` nu a rulat încă într-un proiect real. Pornește un proiect gol, pune tema, adaugă Button și verifică ambele teme. Abia apoi treci la ecrane.
