# Banner

Bannerul cere un lucru, o singură dată, în capul fluxului: text gri, o acțiune roz și un buton de închidere.

**Bază.** Aceeași structură ca Alert din shadcn (pictogramă, text), cu pielea măsurată în aplicație; folosește `role="status"`.

**Măsuri din aplicație.** Înălțime minimă 80, rază `rounded-xl` (măsurat 16), contur de 1 în `primary`, fundal `sunken`. Pin plin de 19 în `primary`, la 13,5 de margine; textul începe la 39. Text `user-caption` în `muted-foreground`. Acțiune `user-btn-sm` în `primary`, cu săgeată de 16. Închidere: „×” de 16 în `foreground`, la 14,5 de margine.

**Ce aduci tu.** Cel mult trei rânduri de text, eticheta acțiunii (un cuvânt) și ce se întâmplă la închidere.

**Reguli.** Un singur banner pe ecran. După ce omul îl închide, nu mai apare în aceeași zi. Pentru erori folosește Alert cu varianta `destructive`.
