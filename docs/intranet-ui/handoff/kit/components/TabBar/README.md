# TabBar

Bara de jos a aplicației: cinci file, dintre care cea activă e o pastilă `primary` cu pictogramă și etichetă.

**Bază.** Nu există în shadcn; e un `nav` cu butoane, scris cu tokenii kitului.

**Măsuri din aplicație.** Înălțime `size-tabbar` (89, cu zona indicatorului), linie sus `border`, margini `space-gutter-feed`, 12 deasupra pastilei. Pastila: `size-control` înaltă, 20 în stânga, 11 între pictogramă și etichetă, 32 în dreapta (nu e simetrică). Eticheta: `user-nav`, cu majuscule, `primary-foreground`. Fila inactivă: o cutie de 41 cu pictograma de 24, contur 2, `foreground`.

**Ce aduci tu.** Cel mult cinci file, fiecare cu o pictogramă Lucide și o etichetă de un cuvânt. Fila curentă primește `aria-current="page"`; toate au `aria-label`, fiindcă eticheta se vede doar pe cea activă.

**Reguli.** Lățimea pastilei urmează eticheta: nu o fixa. Nu colora filele inactive. Nu pune insigne pe file.
