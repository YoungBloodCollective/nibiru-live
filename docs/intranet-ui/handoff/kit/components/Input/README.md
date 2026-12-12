# Input

Input și Label din shadcn/ui, cu șirurile de clase neschimbate.

**Diferență față de stock.** Șirurile sunt neschimbate. Pe user, câmpurile de formular primesc o clasă în plus: `dark:border-border-strong`. Motivul: conturul stock pe user e `input` (`#2e2e2e`), valoarea măsurată pe câmpul de căutare din aplicație, cu doar 1,6:1 pe negru. Căutarea se recunoaște după pictogramă; un câmp de formular gol are doar conturul, deci îi trebuie 3:1 (`border-strong` are 8,2:1).

**Pe user.** Fundalul vine din `dark:bg-input/30` (`#0e0e0e`), lângă `sunken` măsurat. Inelul de focus e alb.

**Pe admin.** Conturul e `input` (`#8c8c8c`), mai închis decât stock ca să țină 3:1 pe alb. Inelul de focus e negru.

**Ce aduci tu.** O etichetă legată prin `for`, un text de substituție care arată un exemplu și, la nevoie, un rând de ajutor. Eroarea se scrie sub câmp, în `destructive`, și câmpul primește `aria-invalid="true"`.

**Reguli.** Fiecare câmp are etichetă vizibilă; textul de substituție nu ține loc de etichetă. Pe user, pentru o alegere dintr-o listă folosește câmpul-card, nu Input.
