# Chip

Chipul filtrează lista de dedesubt: un dreptunghi cu două rânduri, cu contur când nu e ales și umplut cu `primary` când e ales.

**Bază.** Nu e ToggleGroup din shadcn: are două rânduri și lățime fixă. E un `radiogroup` cu butoane `role="radio"`.

**Măsuri din aplicație.** Înălțime `size-chip` (50,5), rază `rounded-sm` (măsurat 6,5–7,5), contur de 1 în `border-strong`. Ales: `bg-primary`, fără contur, text `primary-foreground`. Rândul de filtre: lățime fixă 139,5, distanță `space-chip`, derulare pe orizontală cu ultimul chip tăiat de margine. Grila de zile: două coloane, distanță `space-grid`.

**Text.** Rândul 1: `user-chip` (16, 700). Rândul 2: `user-meta` cu majuscule în rândul de filtre, sau 16/20 normal în grila de zile, unde rândul 1 e cu majuscule.

**Ce aduci tu.** Două rânduri scurte pe chip și starea `aria-checked`. Primul chip e ales la deschidere.

**Reguli.** Nu lăsa chipul să se lățească după text. Un singur chip ales într-un grup.
