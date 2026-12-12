# Funnel

Pâlnia arată drumul de la trecător la cumpărător în trei pași: în zonă, vizite verificate, cumpărări.

**Bază.** Card din shadcn, neschimbat, cu trei rânduri. Derivat: nu există o referință Nibiru pentru admin.

**Rândul.** Stânga: numele pasului (`admin-label`) și ce înseamnă, în trei-patru cuvinte (`admin-caption`, `muted-foreground`). Mijloc: o pistă `muted` înaltă de 28, cu raza `rounded-sm`, umplută pe lățimea pasului față de primul. Dreapta: cifra (`admin-heading`, `tabular-nums`) și, sub ea, cât la sută din pasul de dinainte.

**Culoare.** Primii doi pași au umplutură `primary` (negru). Ultimul pas, cel care contează pentru brand, are umplutură `brand` cu contur `foreground` de 1: rozul singur pe pista deschisă are 1,7:1, conturul negru duce forma.

**Ce aduci tu.** Trei pași, fiecare cu nume, definiție, valoare și procent față de pasul de dinainte.

**Reguli.** Lățimea barei e față de primul pas; procentul scris e față de pasul de dinainte. Scrie amândouă. Nu trece de patru pași.
