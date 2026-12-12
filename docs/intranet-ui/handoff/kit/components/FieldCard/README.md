# FieldCard

Câmpul-card e un rând mare care deschide o alegere: o zonă, o zi, un public. Arată o pictogramă, eticheta și valoarea curentă.

**Bază.** Nu e Input din shadcn: nu se scrie în el, deschide o foaie de alegere. E un `button`.

**Măsuri din aplicație.** 75 înalt, rază 18,5 (scrisă ca atare: nu cade pe scară), fundal `card`, contur `border`. Pătratul cu pictogramă: 35, rază `rounded-sm`, fundal `muted`, contur `border`, pictogramă de 20 în `foreground`, la 18,5 de margine și 14,5 de text. Etichetă `user-label` cu majuscule, în `muted-foreground`. Valoare `user-field-value` (19, 900). Între câmpuri: 10,5.

**Ce aduci tu.** Pictograma, eticheta, valoarea curentă și ce se deschide la apăsare.

**Reguli.** Două sau trei câmpuri-card, urmate de butonul de pagină, fac un ecran cu o singură întrebare. Pentru text scris de om folosește Input.
