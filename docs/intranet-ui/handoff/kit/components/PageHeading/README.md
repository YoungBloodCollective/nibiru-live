# PageHeading

Titlul paginii și capetele de secțiune de pe user, cu partea care contează scrisă în `primary`.

**Bază.** Text simplu, cu stilurile de tip ale kitului; fără componentă shadcn.

**Stiluri.** Titlul paginii: `user-page-title` (34, 900), unul pe ecran, la `space-gutter` de margine. Sub el pot sta un rând mare `user-section-lg` și un rând `user-lead`, amândouă la `space-gutter-feed`: în aplicație stau cu 2,5 mai la stânga decât titlul. Cap de secțiune: `user-section` (26/29, 900) pe două rânduri sau `user-section-lg` (28) pe unul; într-o listă cu filtre, `user-section-sm` (22, 700). Rândul gri de dedesubt: `user-body-sm` în `muted-foreground`. „Vezi tot”: `user-btn` (16, 700), `foreground`, cu săgeata de 14 în `primary`, la 22,5 de marginea din dreapta, centrat pe înălțimea titlului.

**Două tonuri.** O parte a titlului e `foreground`, cealaltă `primary`: fie un rând întreg, fie primul cuvânt. Rozul stă pe cuvântul care deosebește secțiunea de celelalte.

**Ce aduci tu.** Textul și alegerea părții roz. Fără majuscule aici: majusculele sunt pentru `user-hero` și pentru titlul ecranului de detaliu.

**Reguli.** Nu colora tot titlul în roz. Nu pune două rânduri mari sub același titlu de pagină.
