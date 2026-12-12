# ActionCard

Cardul de acțiune propune un singur lucru de făcut și poartă un singur ton: același pe contur, pe pictogramă și pe buton.

**Bază.** Structură proprie; butonul e Button din shadcn cu mărimea `pill` adăugată de kit.

**Măsuri din aplicație.** Fundal `background` (negru, nu `card`), contur de 1 în ton, rază `rounded-lg` (măsurat 11,5). Spațiu interior 19,5 pe laterale, 18 jos. Titlu `user-card-title` (20/24, 900). Pătratul cu pictogramă: 39, rază `rounded-sm`, fundal negru, contur și pictogramă de 24 în ton. Corp `user-body-card` în `subtle-foreground`, cel mult trei rânduri. Buton pe toată lățimea, 34,5 înalt, pastilă, umplut cu tonul, text `brand-foreground` în `user-btn-sm`, cu săgeată. Între carduri: 14,5.

**Tonuri.** `tone-yellow`, `tone-sky`, `primary` (roz), `tone-violet`. Tonul ține de categorie, nu de stare.

**Ce aduci tu.** Tonul, o pictogramă Lucide, un titlu de cel mult două rânduri, un paragraf și eticheta butonului.

**Reguli.** Un singur buton pe card. Nu pune două carduri cu același ton unul sub altul. Nu folosi tonurile pentru succes sau eroare: pentru asta sunt `success`, `warning` și `destructive`.
