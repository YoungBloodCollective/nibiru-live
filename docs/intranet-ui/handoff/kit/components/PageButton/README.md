# PageButton

Butonul de pagină e acțiunea principală a unui ecran: pe toată lățimea, cu colțuri rotunjite, nu pastilă.

**Bază.** Button din shadcn, varianta `default`, cu mărimile adăugate de kit: `cta`, `cta-sm`, `float`.

**Măsuri din aplicație.** `cta`: `size-cta` înalt (47), rază `rounded-lg` (măsurat 12–13,5), text `user-btn-lg` (17,5, 700), cu săgeată de 22 când duce pe alt ecran. `cta-sm`: `size-control` înalt (41,5), text `user-btn`, fără săgeată. Sub buton: o notă `user-body-sm` la 14, sau un link `user-btn` în `primary` la 25,5 (măsurat până la vârful literelor). Pe hartă: pastila plutitoare `float` (41 înaltă, text `user-btn`, cu pictogramă) la 14 de margine și de bara de jos, iar deasupra ei, la 18,5, un buton rotund de 36 pe `card`, cu pictograma în `primary`.

**Ce aduci tu.** Eticheta: un verb și un obiect, cel mult trei cuvinte.

**Reguli.** Un singur buton de pagină pe ecran. Acțiunea a doua e un link sub el, nu un al doilea buton plin. În carduri butonul e pastilă (`pill`, `pill-lg`), nu `cta`.
