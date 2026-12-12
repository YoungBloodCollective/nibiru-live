# AppHeader

Antetul are trei forme: pe ecranele de bază (siglă, căutare, butoane-pictogramă), pe detaliu (buton rotund „înapoi” și titlu cu majuscule) și pe ecranele cu o singură întrebare (doar butonul rotund de închidere).

**Bază.** Căutarea e Input din shadcn cu trei clase schimbate (`h-[35px] rounded-sm pl-[34px]`) și textul `user-caption`. Butoanele-pictogramă sunt Button `outline`, mărimea `icon-sm`, neschimbate: pe user dau exact fundalul adâncit și conturul măsurate. „Înapoi” e Button `default` cu `size-[30.5px] rounded-full`; „închide” e Button `outline` cu `size-[31px] rounded-full bg-card border-border`.

**Măsuri din aplicație.** Rând la `space-gutter` de margini. Sigla: 25,5 × 31, la 16 de căutare. Căutarea: 35 înaltă, rază măsurată 8, pictogramă de 16, text de substituție în `muted-foreground`. Butoane-pictogramă: 32, pictogramă de 18, la 10,5 unul de altul. Pe detaliu, titlul e `user-page-title` cu majuscule, la 11,5 de buton.

**Ce aduci tu.** Sigla aplicației: kitul nu o conține, în locul ei e un chenar punctat. Cel mult trei butoane-pictogramă, fiecare cu `aria-label`.

**Reguli.** Conturul căutării e cel din aplicație și are doar 1,6:1 pe negru; câmpul se recunoaște după pictogramă și text. Nu folosi această formă pentru câmpuri de formular (vezi Input).
