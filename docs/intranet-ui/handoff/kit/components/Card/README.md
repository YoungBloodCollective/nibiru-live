# Card

Card din shadcn/ui, cu șirurile de clase neschimbate.

**Diferență față de stock.** Neschimbat. Cu baza de rază a kitului, `rounded-xl` dă 16,8.

**Pe user.** `bg-card` e `#111111`, conturul e `border`, umbra nu se vede pe negru. E aceeași piele ca la cardul de festival din aplicație (rază măsurată 15,5). Tiparele de pe user (card de ofertă, card cu afiș, card de acțiune) își scriu spațiile măsurate, nu `py-6` și `gap-6`.

**Pe admin.** Card alb pe fundalul `sunken`, cu `border` și `shadow-sm`. E unitatea de bază a panoului.

**Ce aduci tu.** Titlul, o descriere de un rând, conținutul și, în subsol, cel mult două butoane. `CardAction` ține un badge sau un buton-pictogramă în colțul din dreapta sus.

**Reguli.** Nu pune card în card. Pe admin nu schimba spațiul interior: `px-6` și `py-6` țin panoul aliniat.
