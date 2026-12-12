# ChartStyle

Stilul graficelor din panou: negrul duce datele, griul compară, rozul marchează un singur lucru.

**Bază.** SVG scris de mână, în Card din shadcn; culorile vin din `chart-1` … `chart-5` prin clasele `fill-chart-*` și `stroke-chart-*`. Derivat: nu există o referință Nibiru pentru admin. Într-un proiect real, aceleași culori se dau componentei Chart din shadcn (Recharts).

**Culori pe admin.** `chart-1` (negru): seria principală, ca bare sau ca linie de 2. `chart-2` (gri, 4,7:1): seria de comparație, linie întreruptă de 1,5. `chart-3` (roz): doar umplutură, fie sub linia `chart-1`, fie pe o singură bară, cu contur `foreground` de 1. Rozul singur pe alb are 1,9:1, așa că forma e mereu dusă de negru. `chart-4` și `chart-5` urmează aceeași regulă.

**Culori pe user.** Pe negru toate cele cinci culori trec de 3:1 și pot sta singure; `chart-1` e roz.

**Părți.** Linii de grilă `border`, de 1. Axe fără linie proprie; etichete `admin-caption` în `muted-foreground`, cu `tabular-nums`. Bare cu colțuri de 2. Valoarea se scrie direct doar pe elementul evidențiat. Legenda stă deasupra graficului: semn și cuvânt. Seriile se deosebesc prin luminozitate și prin formă (plin, întrerupt), nu doar prin nuanță.

**Ce aduci tu.** Datele, eticheta axei orizontale și un `aria-label` care spune în cuvinte ce arată graficul.

**Reguli.** Cel mult două serii și o evidențiere. Fără degradeuri și fără umbre. Axa verticală pornește de la zero la bare.
