# Badge

Badge din shadcn/ui, cu șirurile de clase neschimbate.

**Diferență față de stock.** Variantele `default`, `secondary`, `destructive`, `outline` sunt neschimbate. Kitul adaugă:
- forma de etichetă, pentru user: `h-[23.5px] rounded-[4px] px-2 py-0 user-caption` peste `default` (roz) sau `secondary` (gri). E eticheta de loc măsurată în aplicație.
- varianta `brand`: `bg-brand text-brand-foreground`. Pe admin e singurul fel în care rozul apare într-un badge.

**Stări.** O stare se scrie ca `outline` cu un punct colorat (`bg-success`, `bg-warning`, `bg-muted-foreground`) și un cuvânt. Culoarea nu poartă singură sensul.

**Pe user.** `default` e roz cu text negru; `secondary` e griul etichetei neutre (`secondary`).

**Pe admin.** `default` e negru. Rozul apare doar ca `brand`, pentru „live” și pentru cifra evidențiată.

**Ce aduci tu.** Un cuvânt sau o cifră.

**Reguli.** Tonurile de categorie nu se folosesc în badge-uri. Niciodată text roz pe alb.
