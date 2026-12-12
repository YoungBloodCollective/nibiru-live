# StatCard

Cardul de indicator arată o singură cifră a activării, cu tendința ei și un rând de context.

**Bază.** Card din shadcn, neschimbat în afară de `gap-4`. Urmează convenția din blocurile de panou shadcn: `CardDescription` pentru nume, cifra în locul titlului, `CardAction` cu un Badge `outline` pentru tendință, `CardFooter` pentru context. Derivat: nu există o referință Nibiru pentru admin.

**Text.** Nume `text-sm` în `muted-foreground`. Cifra: `admin-kpi` cu `tabular-nums`. Unitatea, dacă există, lângă cifră, în `admin-label`. Tendința: semn, valoare și săgeată (`trending-up` sau `trending-down`). Context: `admin-caption`.

**Ce aduci tu.** Numele indicatorului, valoarea, diferența față de ieri la aceeași oră și un rând care spune cu ce se compară.

**Reguli.** Trei sau patru carduri pe un rând, la `space-admin-gap`. Fără roz aici: rozul e păstrat pentru cardul „live” și pentru pasul final din pâlnie. Tendința se citește din semn și din săgeată, nu din culoare.
