# Brief UI pe ecrane

_12 dec 2026 · scris cu Impeccable `shape` (varianta publică, v4.13.8) · fluxuri și cadru: `briefs/ui-brief-demo.md` · kit: „Nibiru kit”_

Toate ecranele sunt în modul Operate: omul are o treabă de făcut, iar interfața nu trebuie să-i stea în cale. Intervalele de date sunt presupuneri de lucru.

## Persone
- **Fanul cu gașcă** · user, întunecat. 16–22 de ani, venit cu prietenii. Noaptea, în mulțime, cu o mână pe telefon, rețea instabilă.
- **Omul de la stand** · admin, luminos. Răspunde de activarea brandului (una singură per brand). Laptop sau tabletă la stand, întrerupt des.

Sub 16 ani nu intră în secțiune.

## Unde stă fiecare (aplicația Nibiru)
- **Gașca:** filă nouă în bara de jos.
- **Chat:** ecran propriu, numit Chat.
- **Oferte:** pe Hartă, la standul brandului. Harta va fi un model 3D (vine de la Octavian); până atunci, placeholder.
- **Stele:** în Profil.

## User

### U1 · Intrare și acord
- **Moment:** prima deschidere a filei Gașca.
- **Rezultat:** acceptă locația. Dacă refuză, știe exact ce pierde.
- **Conținut:** trei beneficii, câte un rând (gașca pe zone, chat fără internet, stele la standuri); ce se vede (zona, nu punctul exact) și cine vede (doar gașca).
- **Stări:** acceptat · refuzat: primește doar oferte generice, fără gașcă și fără stele, cu drum înapoi spre acord.
- **Din kit:** PageHeading, FieldCard, PageButton.

### U2 · Fă-ți gașca
- **Moment:** imediat după acord, sau când adaugă pe cineva.
- **Rezultat:** are cel puțin un prieten în gașcă.
- **Conținut:** trei căi (cod de bilet, cod scanat de pe telefonul celuilalt, link de invitație); cereri primite și trimise. Gașcă de 2–12 oameni.
- **Stări:** fără nimeni · cerere în așteptare · cerere primită · cod greșit · fără rețea.
- **Din kit:** FieldCard, PageButton, Banner.

### U3 · Gașca pe zone
- **Moment:** și-a pierdut prietenii sau vrea să se adune cu ei. E ecranul din fila Gașca.
- **Rezultat:** știe în ce zonă e fiecare, dintr-o privire.
- **Conținut:** prietenii grupați pe zonă (Arenă, Berărie, Promenadă, The Fool), cu „acum X min” (0–60+); semnul „ne vedem aici”; hartă sau listă; controlul propriei locații (o oră, până la final, oprit).
- **Stări:** gașcă goală · prieten cu locația oprită · prieten în afara rețelei · eu în afara rețelei, cu ultima poziție marcată ca veche.
- **Din kit:** Segmented, Chip, Avatar, Banner.

### U4 · Chat
- **Moment:** vrea să scrie cuiva din gașcă; în jur e zgomot.
- **Rezultat:** mesajul pleacă din două atingeri.
- **Conținut:** conversație de grup și unu-la-unu; mesaje vocale de cel mult 30 s; răspunsuri rapide („Sunt la scenă”, „Vin la voi”, „Unde sunteți?”).
- **Stări:** trimis · livrat · citit · în așteptare până revine rețeaua · eșuat, cu reîncercare.
- **Din kit:** Input, Avatar, Badge.

### U5 · Ofertă primită
- **Moment:** notificare de la un brand, în timp ce face altceva. Atingerea o deschide pe Hartă, la standul brandului.
- **Rezultat:** decide în câteva secunde dacă merge la stand.
- **Conținut:** brandul, ce primește (10–200 de stele), zona, cât mai ține oferta, cât trebuie să stea. Oprirea ofertelor e la o atingere distanță.
- **Stări:** activă · expirată · buget terminat · deja folosită · oferte oprite · generică (fără zonă și fără stele), pentru cine a refuzat locația.
- **Din kit:** OfferCard, Badge, PageButton.

### U6 · Stele primite
- **Moment:** a stat la stand cât trebuia; nu a apăsat nimic. Soldul și istoricul stau în Profil.
- **Rezultat:** înțelege de ce a primit stele și câte are.
- **Conținut:** „+N stele” de la brand, soldul, unde le poate cheltui, istoricul vizitelor.
- **Stări:** prima recompensă · recompensă în așteptare, fără rețea · sold zero.
- **Din kit:** PageHeading, Banner, OfferCard.

## Admin

### A1 · Activarea live
- **Moment:** în timpul activării, între doi clienți. Se uită câteva secunde.
- **Rezultat:** știe dacă merge și dacă e momentul pentru o ofertă.
- **Conținut:** oameni în zonă acum (0–5.000), cu trend pe ultima oră; vizite verificate azi; vizitatori unici; timp mediu petrecut.
- **Stări:** încă fără date · grup prea mic pentru afișare · actualizat acum X secunde · rețea pierdută.
- **Din kit:** AdminShell, LiveCounter, StatCard, ChartStyle.

### A2 · Ofertă nouă
- **Moment:** traficul scade sau vrea un vârf.
- **Rezultat:** trimite o ofertă corectă din prima, în limitele ei.
- **Conținut:** public (zona mea, zona vecină, au trecut și n-au cumpărat, toată lumea ca ofertă generică), text scurt, stele, minute de vizită, durată; câți o primesc (20–5.000) și cât costă cel mult; notificări rămase azi. Confirmarea stă în pagină, nu într-o fereastră peste ea.
- **Stări:** public sub pragul minim · limită de notificări atinsă · buget insuficient · trimisă.
- **Din kit:** OfferForm, StatCard.

### A3 · Rezultatul ofertei
- **Moment:** imediat după trimitere, apoi din când în când.
- **Rezultat:** vede dacă oferta a adus oameni și vânzări.
- **Conținut:** pâlnia primită → au venit → au cumpărat, pe loc; stelele cheltuite din buget; ofertele anterioare, pentru comparație.
- **Stări:** abia trimisă, cu zerouri care au sens · în curs · încheiată · oprită la buget. În demo, cumpărăturile sunt simulate și etichetate.
- **Din kit:** Funnel, DataTable, ChartStyle.

## Decizii luate (12 dec)
- Cine refuză locația primește doar oferte generice.
- Sub 16 ani nu sunt incluși.
- Un brand are o singură activare.
- Punctele se numesc stele.
- Navigație: Gașca în bara de jos, Chat ca ecran propriu, ofertele pe Hartă, stelele în Profil.

## Rămase deschise
1. Chat: de unde se deschide? Presupun că din Gașca (atingi un prieten sau grupul), nu din bara de jos.
2. Oferta generică nu dă stele celor fără locație, pentru că vizita nu poate fi verificată. (presupunere)
3. De unde știm vârsta: din contul Nibiru?
