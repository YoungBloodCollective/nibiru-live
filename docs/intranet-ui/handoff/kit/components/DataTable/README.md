# DataTable

Tabelul de date listează ofertele trimise, cu cifrele lor, într-un card.

**Bază.** Card, Table, Input, Button și Badge din shadcn, toate neschimbate. Derivat din convențiile shadcn pentru tabele de date; nu există o referință Nibiru pentru admin.

**Structură.** În `CardHeader`: titlu, un rând care explică cifra mai puțin evidentă și, în `CardAction`, căutarea (Input cu `h-8 pl-8` și pictogramă) și exportul (Button `outline`, `sm`). În `CardContent`: tabelul. În `CardFooter`: numărul de rânduri și paginarea (Button `outline`, `icon-sm`).

**Coloane.** Codul în `admin-code`, `muted-foreground`. Numele în `font-medium`. Orele și cifrele la dreapta, cu `tabular-nums`. Starea: Badge `outline` cu punct (`success` pentru activă, `muted-foreground` pentru expirată) sau `secondary` pentru ciornă. Ultima coloană: un buton-pictogramă `ghost` cu `aria-label`.

**Ce aduci tu.** Rândurile, cu cel mult opt coloane. Unde nu există valoare, scrie o linie lungă, nu zero.

**Reguli.** Fără roz în tabel. Un rând are 40 înălțime; nu-l mări. Sortarea, când există, se arată cu o săgeată lângă capul de coloană.
