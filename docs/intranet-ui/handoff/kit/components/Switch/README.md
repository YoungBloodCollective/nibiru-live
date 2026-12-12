# Switch

Switch din shadcn/ui, cu o singură clasă schimbată pe user.

**Diferență față de stock.** Pe user, `dark:data-[state=unchecked]:bg-input/80` devine `dark:data-[state=unchecked]:bg-border-strong/60`. Motivul: `input` pe user e conturul măsurat al câmpului de căutare (`#2e2e2e`), iar la 80% pista oprită dă 1,4:1 pe negru și dispare; cu `border-strong` la 60% dă 3,4:1. Pe admin e neschimbat: pista oprită e `input` (`#8c8c8c`, 3,4:1 pe alb).

**Pe user.** Pornit: pistă roz, buton negru. Oprit: pistă gri, buton alb.

**Pe admin.** Pornit: pistă neagră, buton alb.

**Ce aduci tu.** O etichetă care spune ce se întâmplă când e pornit, legată prin `for`.

**Reguli.** Switch-ul are efect imediat. Dacă schimbarea se salvează cu un buton, folosește o bifă.
