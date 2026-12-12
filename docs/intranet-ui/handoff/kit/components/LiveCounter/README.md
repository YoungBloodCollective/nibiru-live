# LiveCounter

Cardul „live” arată câți oameni sunt în zona standului chiar acum. E singurul card negru din panou și singurul loc unde rozul e text.

**Bază.** Card din shadcn cu trei clase în plus: `border-primary bg-primary text-primary-foreground`. Derivat: nu există o referință Nibiru pentru admin; cardul duce suprafața user (negru și roz) în panou, pentru cifra care se mișcă.

**Culoare.** Fundal `primary` (negru). Cifra în `brand`: roz pe negru are 11,2:1. Textul mic e `primary-foreground` la 75% (11,1:1). Badge-ul „Live” e varianta `brand`. Barele mici sunt `brand`.

**Text.** Cifra: `admin-kpi-lg` cu `tabular-nums`. Restul: `text-sm` și `admin-caption`.

**Ce aduci tu.** Valoarea de acum, diferența față de acum o oră, ultimele valori pentru bare (cel mult 14) și momentul ultimei actualizări. Barele au un `aria-label` care spune în cuvinte ce arată.

**Reguli.** Un singur card „live” pe ecran. Rozul ca text e permis doar aici, pe negru; pe alb nu. Dacă datele au mai mult de un minut, scoate badge-ul „Live” și scrie ora.
