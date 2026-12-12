# ToggleGroup

ToggleGroup și Toggle din shadcn/ui, cu o singură schimbare la starea aleasă.

**Diferență față de stock.** În `toggleVariants`, `data-[state=on]:bg-accent data-[state=on]:text-accent-foreground` devine `data-[state=on]:bg-primary data-[state=on]:text-primary-foreground`. Motivul: `accent` e la o treaptă de fundal în ambele teme (1,1:1 pe alb, 1,4:1 pe negru), iar opțiunea aleasă trebuie să se vadă prin luminozitate. Restul e neschimbat.

**Pe user.** Opțiunea aleasă e roz cu text negru. Pentru hartă/listă există și comutatorul în formă de pastilă (Segmented).

**Pe admin.** Opțiunea aleasă e neagră. Se folosește în formulare pentru alegeri scurte, care încap pe un rând: durata unei oferte, publicul.

**Ce aduci tu.** Două până la patru etichete scurte și `type="single"` sau `"multiple"`.

**Reguli.** Dacă opțiunile nu încap pe un rând, folosește o listă, nu ToggleGroup.
