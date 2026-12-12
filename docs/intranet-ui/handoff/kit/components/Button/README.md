# Button

Button din shadcn/ui (new-york-v4), cu șirurile de clase neschimbate; culoarea vine din tokeni.

**Diferență față de stock.** Variantele (`default`, `secondary`, `outline`, `ghost`, `destructive`, `link`) și mărimile stock (`xs`, `sm`, `default`, `lg`, `icon`, `icon-sm`, `icon-lg`) sunt neschimbate. Kitul adaugă cinci mărimi în `buttonVariants.size`, toate pentru user și toate măsurate în aplicație:

| mărime | clase | unde |
|---|---|---|
| `cta` | `h-(--size-cta) w-full gap-0.5 rounded-lg px-6 user-btn-lg`, pictogramă de 22 | butonul de pagină |
| `cta-sm` | `h-(--size-control) w-full rounded-lg px-6 user-btn` | butonul de pagină scurt |
| `pill-lg` | `h-(--size-control) rounded-full px-5 user-btn-lg` | butonul din cardul de ofertă |
| `pill` | `h-[34.5px] rounded-full px-5 user-btn-sm` | butonul din cardul de acțiune |
| `float` | `h-(--size-control) rounded-full px-5 user-btn` | pastila plutitoare de pe hartă |

**Pe user.** `default` e roz cu text negru (`primary`, `primary-foreground`). `outline` cu mărimea `icon-sm` dă butonul-pictogramă din antet. În cardurile de acțiune butonul ia tonul cardului: `bg-tone-yellow text-brand-foreground hover:bg-tone-yellow/90`.

**Pe admin.** `default` e negru. Mărimile stock sunt de ajuns; mărimile kitului nu se folosesc aici.

**Ce aduci tu.** Eticheta (un verb, cel mult trei cuvinte) și, dacă e cazul, o pictogramă Lucide; fără clasă de mărime, pictograma ia 16.

**Reguli.** Un singur buton `default` într-o zonă. Text alb pe roz nu există: pe `primary` scrie `primary-foreground`. Butonul fără etichetă are `aria-label`.
