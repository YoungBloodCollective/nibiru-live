# OfferForm

Formularul de ofertă e locul în care brandul scrie și trimite o ofertă: câteva câmpuri, două alegeri scurte, la câți oameni ajunge și butonul de trimitere.

**Bază.** Card, Label, Input, ToggleGroup, Switch și Button din shadcn. Derivat din convențiile shadcn pentru formulare; nu există o referință Nibiru pentru admin.

**Structură.** O coloană, cu `gap-5` între câmpuri și `gap-2` între etichetă și control. Două câmpuri scurte pot sta pe un rând. Alegerile cu două sau trei opțiuni sunt ToggleGroup `outline`; opțiunea aleasă e neagră. Sub câmpuri: un rând pe `sunken` care spune la câți oameni ajunge oferta, cu cifra pe umplutură `brand` și text `brand-foreground`. În subsol, la dreapta: „Renunță” (`outline`) și „Trimite oferta” (`default`).

**Ce aduci tu.** Câmpurile ofertei, publicurile posibile cu numărul lor de oameni și ce se întâmplă după trimitere.

**Reguli.** Un singur buton negru în formular. Cifra pe roz e singura pată de culoare; rozul nu e niciodată text pe alb. Eroarea unui câmp se scrie sub el, în `destructive`.
