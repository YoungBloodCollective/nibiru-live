# PosterCard

Cardul cu afiș prezintă o activare sau un eveniment: imaginea sus, lipită de margini, apoi titlu, dată și eticheta de loc.

**Bază.** Structură proprie pe tokenii `card` și `border`; eticheta e Badge din shadcn cu forma `tag`.

**Forma de carusel.** Lățime 224, rază 18,5 (scrisă ca atare: nu cade pe scară), contur de 1 în `foreground`, afiș în raport 5:7 cu o linie `foreground` dedesubt. Corp: 16 pe laterale și jos; titlu `user-poster-title-sm` pe cel mult două rânduri, data `user-caption` în `muted-foreground`, eticheta roz (Badge `default`, text `user-caption`). Cardurile stau la `space-grid` unul de altul, iar al doilea e tăiat de marginea ecranului.

**Forma de grilă.** Două coloane la `space-grid`, rază `rounded-sm` (măsurat 8), contur `border`, afiș în raport 2:3, fără linie. Corp: 11 pe laterale; titlu `user-poster-title`, data `user-meta`, eticheta gri (Badge `secondary`).

**Ce aduci tu.** Imaginea afișului, în raportul formei alese. În previzualizare ține locul ei un bloc într-un ton, cu numele scris mare; nu e parte din tipar.

**Reguli.** Contur alb doar în carusel. Nu amesteca cele două forme în aceeași listă. Titlul nu trece de două rânduri.
