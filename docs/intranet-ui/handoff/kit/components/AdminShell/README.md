# AdminShell

Scheletul panoului de brand: bară laterală cu navigație, bară de sus cu locul în care ești și acțiunea principală, și zona de lucru cu carduri.

**Bază.** Tokenii `sidebar*` din shadcn și componentele Card, Tabs, Badge, Button, Avatar. Derivat din blocurile de panou shadcn; nu există o referință Nibiru pentru admin. Într-un proiect real, bara laterală e componenta Sidebar din shadcn.

**Bara laterală.** Lățime `size-sidebar` (256), fundal `sidebar`, linie `sidebar-border`. Sus: numele produsului, în text simplu (kitul nu are siglă). Apoi activarea curentă și navigația: rânduri de 36, `admin-label`, pictogramă Lucide de 16. Rândul curent e o pastilă `sidebar-primary` cu text `sidebar-primary-foreground`: aceeași idee ca fila activă de pe user, în negru. Jos: omul din cont.

**Bara de sus.** Înălțime `size-topbar` (56), fundal `background`, linie `border`. Stânga: firul de navigare. Dreapta: Badge `brand` „Live” cât timp datele curg și singurul buton negru al ecranului.

**Zona de lucru.** Fundal `sunken`, margine `space-admin-pad`, carduri la `space-admin-gap`. Sus: titlul paginii (`admin-title`), un rând de context și Tabs pentru perioadă. Primul rând: cardul „live” și patru indicatori, pe două coloane. Al doilea: pâlnia și graficul.

**Ce aduci tu.** Cel mult șase intrări de navigație, numele activării și cardurile paginii.

**Reguli.** Un singur buton `default` în bara de sus. Rozul apare în cel mult trei locuri pe ecran: badge-ul „Live”, cardul „live” și un element evidențiat într-un grafic sau în pâlnie. Panoul e gândit pentru cel puțin 1024 lățime.
