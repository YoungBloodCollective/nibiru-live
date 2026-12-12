Kitul are două suprafețe, construite pe shadcn/ui (new-york-v4) și Tailwind v4. Componentele sunt cele stock; kitul le dă tokenii, câteva mărimi în plus și tiparele de mai jos.

## Cele două suprafețe

| | User | Admin |
|---|---|---|
| Cine o vede | participantul, în secțiunea noastră din aplicația festivalului | brandul, în panoul lui de lucru |
| Temă | `data-theme="dark"` (prima temă, implicită) | `data-theme="light"` |
| Fundal | negru (`background`), carduri pe `card` | `sunken` în spatele cardurilor albe |
| Acțiunea principală | roz: `primary` e alias la `brand` | negru: `primary` e `#000000` |
| Rozul | culoarea acțiunii și a lucrului ales | doar accent, ca umplutură cu text negru, pe cifre și stări |
| Ton | mare, gras, cu majuscule pe titlurile de ecran | dens și liniștit: cifre, tabele, `text-sm` |

- Pune `data-theme` pe rădăcina secțiunii. Nu amesteca suprafețele pe același ecran; singura excepție e cardul „live” din panou, care e negru.
- Scrie ecranele participantului doar cu tiparele din grupa „User · tipare” și ecranele de brand doar cu cele din „Admin · tipare”. Componentele shadcn merg pe amândouă.
- Pe admin, rozul nu e niciodată text pe alb (1,9:1) și nici formă singură pe alb. Apare ca `bg-brand` cu text `brand-foreground`, sau cu un contur `foreground` de 1.

## Cum se folosește

- Proiect nou: instalează shadcn/ui cu stilul new-york-v4 și înlocuiește `globals.css` cu `theme/globals.css` din kit. Numele variabilelor sunt cele din shadcn (`--background`, `--primary`, `--radius` …), deci componentele adăugate cu `shadcn add` iau tema fără alte schimbări.
- Varianta `dark:` din Tailwind urmează atributul `data-theme`, nu clasa `.dark`: e activă peste tot, mai puțin într-o zonă `data-theme="light"`. Definiția e în `theme/globals.css`. Nu pune o zonă light într-o zonă dark care nu e `<html>`.
- Componentele stock rămân cu șirurile lor de clase. Schimbările kitului sunt puține și sunt scrise în ghidul fiecărei componente: cinci mărimi în plus la Button, forma de etichetă și varianta `brand` la Badge, starea aleasă pe `primary` la Toggle, pista oprită la Switch pe user, conturul tare la Input pe user.
- Stilurile de tip din tokeni devin clase (`user-page-title`, `admin-kpi` …). Stau în afara straturilor Tailwind, deci câștigă în fața claselor `text-sm` și `font-medium` din șirurile stock. Pentru majuscule adaugă `uppercase`; pentru cifre aliniate, `tabular-nums`.
- Distanțele și mărimile măsurate sunt variabile: `px-(--space-gutter)`, `h-(--size-control)`.

## Culoare

- `brand` e rozul Nibiru, `#ffa0d1`. Textul de pe el e `brand-foreground`, negru. Niciodată alb pe roz.
- `primary` e culoarea acțiunii: roz pe user, negru pe admin. Scrie mereu `bg-primary text-primary-foreground`; nu scrie rozul direct într-o componentă care trebuie să meargă pe ambele suprafețe.
- `accent` e numele shadcn pentru suprafața de hover. Nu e rozul.
- Tonurile `tone-yellow`, `tone-sky`, `tone-violet` și rozul sunt culori de categorie pe user: un card de acțiune poartă un singur ton, pe contur, pe pictogramă și pe buton. Tonurile nu înseamnă stare.
- Stările au tokenii lor: `success`, `warning`, `destructive`. O stare vine mereu cu un cuvânt sau o pictogramă.
- Griuri pe user: `muted-foreground` pentru text secundar, `subtle-foreground` pentru corpul cardurilor de acțiune. Pe admin există un singur gri de text, `muted-foreground`.
- Suprafețe pe user, de la adânc la ridicat: `background` (ecran, carduri de acțiune), `sunken` (căutare, banner), `card` (carduri, câmpuri), `muted` (pătratul cu pictogramă), `secondary` (eticheta gri).
- Contururi pe user: `border` pentru carduri și linii; `border-strong` pentru chipuri și câmpuri de formular; `foreground` pentru cardul din carusel; `primary` pentru banner; tonul pentru cardul de acțiune. Conturul `input` e cel al câmpului de căutare din aplicație și are doar 1,6:1 pe negru: folosește-l doar unde o pictogramă sau un text arată deja că e un control.
- Contururi pe admin: `border` e decorativ; `input` ține 3:1 și e marginea câmpurilor.
- Inelul de focus e `ring` la 50%, cum îl desenează clasele stock: alb pe user, negru pe admin.
- Text: cel puțin 4,5:1 pe fundalul numit în nota tokenului. Contururi de control și semne care poartă sens: cel puțin 3:1.

## Tipografie

- O singură familie, Inter, pentru tot (`font-sans` și `font-heading`). Aplicația folosește un grotesc pentru care Inter e cea mai apropiată familie deschisă; site-ul folosește Helvetica Now Display, care nu se poate livra. `font-mono` e Geist Mono, doar pentru coduri pe admin.
- User: greutăți 400, 700 și 900. Titlurile sunt 900, fără spațiere între litere. Spațiere pozitivă doar pe etichetele mici cu majuscule (`user-label`, `user-label-sm`).
- Majuscule pe user: titlul centrat (`user-hero`), titlul ecranului de detaliu (`user-title`), eticheta filei active, etichetele mici, al doilea rând din chip. Titlul paginii și capetele de secțiune se scriu normal.
- Titlurile de secțiune sunt în două tonuri: o parte `foreground`, o parte `primary`.
- Admin: greutăți 400, 500, 600 și 700. Fără 900 și fără majuscule. Baza e `text-sm` (14/20); cifrele mari sunt `admin-kpi` și `admin-kpi-lg`, cu `tabular-nums`. Nimic sub 12.
- Pe user, cel mai mic text e `user-label-sm`, 11,5, măsurat în aplicație; nu coborî sub el.

## Formă

Raza are o singură bază, `radius` = 12, iar treptele se calculează ca în shadcn.

| clasă | valoare | pe user (măsurat în aplicație) | pe admin |
|---|---|---|---|
| `rounded-[4px]` | 4 | eticheta de loc | – |
| `rounded-sm` | 7,2 | chipuri (6,5–7,5), pătratul cu pictogramă, miniatura, căutarea, cardul de grilă (8) | pista din pâlnie |
| `rounded-md` | 9,6 | butoanele-pictogramă (8,5) | butoane, câmpuri |
| `rounded-lg` | 12 | butonul de pagină (12–13,5), cardul de acțiune (11,5) | alerte, lista de file |
| `rounded-xl` | 16,8 | cardul de ofertă (15,5), bannerul (16) | carduri |
| `rounded-[18.5px]` | 18,5 | cardul din carusel, câmpul-card | – |
| `rounded-full` | – | fila activă, butoanele din carduri, comutatorul, butoanele rotunde | badge-uri, avatare |

- Pe user, tot ce apeși într-un card sau în navigație e pastilă; butonul de pagină e dreptunghi rotunjit.
- Contururile au 1. Suprafețele se despart prin contur și prin treapta de fundal, nu prin umbră.
- Umbre: pe user nu există. Pe admin rămân cele stock din shadcn (`shadow-xs` pe controale, `shadow-sm` pe carduri).
- Fără degradeuri pe elementele de interfață.

## Compoziție pe user

Regulile vin din măsurarea a opt capturi ale aplicației Nibiru, la lățimea de 393.

- Un ecran de bază are trei părți: antet, conținut care derulează și bara de jos (`size-tabbar`). Un ecran cu o singură întrebare nu are bară de jos: are un buton rotund de închidere, un titlu `user-hero` centrat, două sau trei câmpuri-card și butonul de pagină.
- Marginea laterală e `space-gutter` (20). Fluxul Acasă și bara de jos folosesc `space-gutter-feed` (17,5).
- Cardurile puse unul sub altul stau la `space-stack` (14). În grilă și în carusel, la `space-grid` (12). Chipurile, la `space-chip` (10).
- Caruselul lasă ultimul card tăiat de marginea ecranului, ca să se vadă că derulează.
- Rozul plin marchează două lucruri: acțiunea principală și lucrul ales (fila, chipul, opțiunea comutatorului). În conținut, un singur buton roz se vede pe ecran la un moment dat.
- Rozul ca text marchează cuvântul-cheie dintr-un titlu, cifra care contează dintr-un card și linkurile de acțiune.
- Un card arată un singur lucru și are cel mult un buton. Butonul din card e pe toată lățimea.
- Când o acțiune duce pe alt ecran, eticheta ei se termină cu săgeata `arrow-right`.
- Fila activă din bara de jos e o pastilă cu pictogramă și etichetă; celelalte file sunt doar pictograme.

## Compoziție pe admin

Nu există o referință Nibiru pentru panou. Regulile vin din convențiile shadcn pentru panouri.

- Scheletul: bară laterală de `size-sidebar`, bară de sus de `size-topbar`, zonă de lucru pe `sunken` cu margine `space-admin-pad` și carduri la `space-admin-gap`.
- Unitatea de bază e Card, cu `px-6` și `py-6` neschimbate. Nu pune card în card.
- Un singur buton negru (`default`) pe ecran sau într-un formular; restul sunt `outline` sau `ghost`.
- Elementul curent din bara laterală e o pastilă neagră: aceeași idee ca fila activă de pe user.
- Rozul apare în cel mult trei locuri pe un ecran: badge-ul „Live”, cardul „live” și un element evidențiat într-un grafic, în pâlnie sau într-un formular.
- Cifrele se aliniază la dreapta și folosesc `tabular-nums`. Tendința se scrie cu semn și săgeată, nu doar cu o culoare.
- În grafice, negrul duce datele, griul compară, rozul e doar umplutură sub o linie neagră sau pe o bară cu contur negru.

## Conținut

- Limba e româna, cu diacritice. Te adresezi cu „tu”. Fără semne de exclamare.
- Cuvinte simple, propoziții scurte: „Treci pe la stand și stai câteva minute.” „Vizita se confirmă singură.”
- Butoane: un verb și un obiect, cel mult trei cuvinte: „Vezi activările”, „Ia oferta”, „Trimite oferta”.
- Cuvintele produsului: activare, stand, zonă, vizită verificată, puncte, gașcă, ofertă. Folosește-le la fel peste tot.
- Cifre: punct la mii (`1.204`), virgulă la zecimale, procentul lipit (`32%`), ora cu două puncte (`20:42`), moneda după sumă (`15 RON`).
- Pe user scrii ce are omul de făcut. Pe admin scrii ce arată cifra și cu ce se compară.
- Fără emoji.

## Pictograme

- Lucide, setul folosit de shadcn: contur de 2, colțuri rotunjite, caseta de 24, culoarea textului (`currentColor`). Pictogramele aplicației Nibiru nu au putut fi copiate; Lucide e cea mai apropiată potrivire și e un înlocuitor.
- Mărimi pe user: 24 în bara de jos și în cardurile de acțiune, 20 în câmpul-card și în banner, 18 în butoanele-pictogramă, 16 lângă text. Pe admin: 16.
- Aplicația folosește pictograme pline în două locuri: pinul din banner și pătratul din câmpul-card. Kitul umple doar pinul; în câmpul-card rămâne conturul Lucide.
- Kitul nu conține sigla Nibiru și nici o siglă a produsului. Unde ar sta sigla, pe user e un chenar punctat, iar pe admin numele scris simplu.
- Un buton doar cu pictogramă are `aria-label`.

## Componente

- Componente shadcn, pe ambele suprafețe: `Button`, `Badge`, `Card`, `Input`, `Tabs`, `ToggleGroup`, `Switch`, `Separator`, `Avatar`, `Progress`, `Skeleton`, `Alert`, `Table`.
- User · tipare: `TabBar`, `PageHeading`, `Chip`, `PosterCard`, `ActionCard`, `OfferCard`, `FieldCard`, `Banner`, `AppHeader`, `Segmented`, `PageButton`, `UserScreens`.
- Admin · tipare: `StatCard`, `LiveCounter`, `Funnel`, `DataTable`, `OfferForm`, `ChartStyle`, `AdminShell`.

Tiparele sunt scrise în HTML cu clase Tailwind, fără bibliotecă de componente proprie: copiază marcajul din previzualizare și păstrează clasele.

## Ce e măsurat și ce e derivat

- **Măsurat în aplicație** (opt capturi, ± 0,5 la text, ± 1 la raze): tot ce ține de suprafața user. Culorile de fundal, de text și de contur, tonurile, mărimile de text și greutățile, razele, înălțimile și distanțele din tiparele „User · tipare”.
- **Măsurat pe site** (stiluri calculate): valoarea exactă a rozului, `#ffa0d1`, și a tonului `tone-sky`.
- **Stock shadcn**: valorile temei light, șirurile de clase ale componentelor, scara de raze.
- **Derivat**: tema light acolo unde se abate de la stock (`input`, `muted-foreground`, `ring`, culorile de grafic), tokenii `accent`, `popover`, `sidebar*`, `success` și `warning`, interliniile titlurilor care apar pe un singur rând, toate tiparele „Admin · tipare”.
- Nota fiecărui token spune din care grupă face parte.

## Ce nu se știe încă

- Lățimea telefonului din capturi e presupusă 393. Dacă era 430, toate mărimile de pe user sunt cu 9% mai mari.
- Fontul aplicației nu a fost identificat. Inter e cea mai bună potrivire deschisă; fontul real e puțin mai lat.
- Greutățile 800 și 900 nu se pot deosebi sigur în capturi; kitul folosește 900.
- `tone-violet` e citit dintr-un contur de 1; nu apare ca umplutură în capturi.
- Culoarea textului de pe eticheta gri nu se vede în capturi; kitul folosește alb.
- Panoul de brand nu are nicio referință vizuală de la Nibiru.
