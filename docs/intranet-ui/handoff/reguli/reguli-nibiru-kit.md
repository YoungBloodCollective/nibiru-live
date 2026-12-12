# Design: kitul Nibiru (v2) — două suprafețe pe bază shadcn

_12 dec 2026 · Kitul complet e design system-ul „Nibiru kit”: https://claude.ai/artifact/1SHzUJK8RbewYyHQjrjNog · v2 înlocuiește v1, care era construit peste Edge 33._

## Ce e
Un singur kit cu două teme, pe shadcn-ul de bază (nume de variabile și componente shadcn), fără nimic moștenit din Edge 33.

| | user | admin |
|---|---|---|
| Pentru | participant, în secțiunea din aplicația Nibiru | brand, în panoul de lucru |
| Temă | întunecată | luminoasă |
| Culoare principală | rozul Nibiru `#ffa0d1`, cu text negru | negru; rozul doar ca umplutură sau contur, niciodată text pe alb |
| Sursă | măsurat din aplicație și site | shadcn de bază plus tipare de dashboard derivate (Nibiru nu are temă luminoasă) |

## Decizii
- **Font:** Inter peste tot; Geist Mono pentru coduri în admin. Fontul real al aplicației nu e identificat sigur; Inter e cu circa 2,5% mai lat, deci trei texte din aplicație se rup pe două rânduri în kit.
- **Rază:** un singur token, 12px, din care se derivă treptele 7,2 / 9,6 / 12 / 16,8. Razele 4 și 18,5 din aplicație sunt scrise ca atare.
- **Pictograme:** Lucide, ca înlocuitor; pictogramele aplicației nu au fost copiate. Fără siglă Nibiru.
- **Previzualizări:** folosesc clasele shadcn reale, prin Tailwind încărcat în browser.

## Ce conține
- **Tokeni:** 41 de culori în două teme (31 cu nume shadcn, 10 extensii: `brand`, `sunken`, `border-strong`, trei culori de categorie, `success`, `warning` și altele), 33 de stiluri de text, o rază.
- **13 componente shadcn** pe ambele suprafețe: Button, Badge, Card, Input, Tabs, ToggleGroup, Switch, Separator, Avatar, Progress, Skeleton, Alert, Table. Fiecare README spune ce diferă de shadcn-ul de bază.
- **12 tipare user:** TabBar, PageHeading, Chip, PosterCard, ActionCard, OfferCard, FieldCard, Banner, AppHeader, Segmented, PageButton, UserScreens (patru ecrane compuse).
- **7 tipare admin:** AdminShell, StatCard, LiveCounter, Funnel, DataTable, OfferForm, ChartStyle.
- **`theme/globals.css`:** fișier de temă pentru un proiect shadcn + Tailwind v4 real.

## Probleme cunoscute
- Conturul câmpurilor pe user are contrast 1,55:1 (valoarea măsurată din aplicație, păstrată); câmpurile de formular folosesc conturul mai puternic.
- Conturul butonului outline pe admin are 1,26:1 (valoarea shadcn de bază).
- Un avertisment de consolă pe fiecare previzualizare, de la Tailwind în browser.
- Pe pagina kitului, tiparele admin apar micșorate în coloana de previzualizare.

## Neverificat
- Kitul deschis într-o sesiune reală pe claude.ai (a fost verificat local și într-un emulator al paginii).
- `theme/globals.css` într-un proiect real.
- Lățimea dispozitivului din capturi (presupusă 393) și identitatea fontului.

## Ce a ieșit din v1
EventCard, FigurePanel, SectionHeading și Tag au fost înlocuite de PosterCard, OfferCard, PageHeading și Badge. Tot CSS-ul Edge (176 KB) a fost scos.
