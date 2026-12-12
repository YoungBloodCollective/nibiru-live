# OfferCard

Cardul de ofertă arată ce primești și cât costă: o miniatură cu titlu, o linie, două cifre alăturate și un buton. E cardul de festival din aplicație, cu conținutul nostru.

**Bază.** Aceeași piele ca Card din shadcn (`bg-card`, `border`, `rounded-xl`), cu spațiile măsurate în aplicație în loc de `py-6` și `gap-6`; butonul e Button cu mărimea `pill-lg`.

**Măsuri din aplicație.** Rază `rounded-xl` (măsurat 15,5), contur `border`, spațiu interior 15. Miniatură 84,5 × 118, rază `rounded-sm`, la 15 de text. Titlu `user-card-title-lg` (22, 700), rând gri `user-body-sm`. Linie `border`. Două coloane; a doua începe la 169 de prima. Stânga: cifra `user-figure` (27/31, 700) în `foreground`, cu eticheta `user-label-sm` dedesubt. Dreapta: un rând gri deasupra, cifra `user-figure` în `primary`, pe cel mult două rânduri, și o notă `user-meta` dedesubt. Buton pe toată lățimea, `size-control` înalt, text `user-btn-lg`. Între carduri: `space-stack`.

**Ce aduci tu.** Miniatura (raport 5:7), titlul, rândul gri, cele două cifre cu etichetele lor și eticheta butonului.

**Reguli.** Cifra roz e cea pe care vrei s-o citească omul întâi; una singură pe card. Eticheta mică e cu majuscule doar sub cifra din stânga.
