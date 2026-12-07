# In My Memory (werktitel)

Een rustige app in één getekend landschap: een **lucht** waar anonieme gedachten als wolkjes voorbijdrijven, een **tuin met een bankje** waar je dingen een plekje geeft, en een **dagboek** met herinneringen om door te geven aan familie.

## Lees eerst

1. `docs/concept.md` – het volledige concept met alle besluiten. Het hoofdstuk **"Bouwopdracht voor Claude Code"** is de opdracht; "Besluiten" gaat voor bij twijfel.
2. `prototype/Main.dc.html` – het interactieve prototype. Dit is de **referentie voor gedrag, teksten, maten en animaties**, geen code om over te nemen (zie `prototype/LEESMIJ.md`).
3. `assets/` – alle afbeeldingen, klaar voor gebruik.

## Techniek (uit de bouwopdracht)

- Eén webpagina, ontworpen voor een staand telefoonscherm van ongeveer 390 × 844. Op een computer in een telefoonkader.
- Demo: geen server, geen accounts; invoer blijft in de browser.
- HTML, CSS en JavaScript, of React met Vite. Animaties met CSS of SVG.
- Schermteksten zijn Nederlands en staan in één apart bestand, zodat vertalen later kan.

## Vaste regels (niet van afwijken zonder te vragen)

**Rust in beeld**
- Zo min mogelijk prikkels. Geen harde witte of gele vlakken achter tekst; zachte, half doorzichtige labels.
- Geen vet zwart. Tekst in zacht leigrijs (`#3D4B5C`, donkerder `#33414F`), hooguit gewicht 700.
- Tips en hints vervagen vanzelf.

**Geen oordeel**
- Nergens tellers, likes, weergaven of ranglijsten. "Alles mag er zijn." Enige uitzondering (eigenaar, 7 december 2026): de Terugblik in het dagboek toont echte getallen, alleen aan jezelf.
- Gebaren bij een wolkje (regenboog, zonnestraal, paraplu, ik ook): één per wolkje, opnieuw tikken haalt het weg.

**Privacy**
- Inloggen alleen met e-mailadres + code. **Geen Google-login.** 30 dagen ingelogd blijven.
- Wolkjes zijn anoniem en tijdelijk; opgelost is echt weg. Alleen je eigen gedachte kun je bewaren. Gemelde wolkjes maximaal 30 dagen bewaard.
- Dagboek en tuin horen bij het account en blijven bewaard.

**Geld**
- Muntjes zijn nooit te koop voor echt geld; je verdient ze door te delen.
- Cosmetica (lijstjes, lettertypes, papier, stickers) mag wel voor echt geld of via een familie-abonnement, zonder invloed op functies.
- Toegankelijkheid (grote letters, leesbaar lettertype, contrast) is altijd gratis.

**Zorg**
- De app vervangt geen professionele hulp. Die melding alleen bij de **eerste start**; hulplijnen staan in het menu.

## Bediening in het kort

- Eén ronde knop onderaan: tikken = typen, vasthouden = inspreken.
- Onderbalk: Dagboek | deelknop | Tuin/Lucht.
- Klein windknopje aan de zijkant: nieuwe wolkjes voor 1 muntje (zacht briesje). Kant instelbaar voor linkshandigen.
- Het schepje leunt tegen het bankje: "Geef het een plekje". Opgraven kan: terugleggen, loslaten als wolk, of terug naar het dagboek.
- Eén boek "Dagboek": elke pagina is een moment; lint "Inhoud" opent de inhoudspagina (Herinneringen, Gedachten, Mensen, Tijdlijn, afdrukken).

## Geparkeerd – niet bouwen

- Diertjes kopen of uitnodigen met muntjes.
- Andermans tuin bezoeken (vrienden of willekeurige tuin): alleen als concept in het document.

## Besloten door de eigenaar (4 december 2026)

- **Loslaten als wolk** uit de tuin vraagt eerst om bevestiging: daarna is het echt weg.
- De instelling **"De wind komt van" is geschrapt**. Afstand zie je aan de diepte: grote wolkjes van dichtbij, kleine vage van ver weg.
- **Zelf afdrukken als pdf is gratis**, maar eenvoudig: lagere resolutie, standaard lettertype en standaard lijstjes. Het gedrukte boek is betaald, in hoge kwaliteit en in je eigen stijl.
- **Bijzondere dagen herhalen standaard niet** elk jaar; de gebruiker zet dat per dag zelf aan.
- **30 dagen** om een verwijderd moment terug te halen is akkoord.

## De code van de demo

Gewone HTML, CSS en JavaScript, zonder bouwstap: `index.html` openen is genoeg.

- `js/teksten.js` – alle schermteksten (`TEKST`) en de voorbeeldinhoud (`VOORBEELD`). Nieuwe tekst komt hier, nooit los in `app.js`.
- `js/app.js` – de logica. `P` is wat in de browser bewaard blijft (`localStorage`), `S` is de stand van het scherm. `teken()` tekent de lagen opnieuw; de wolkjes en de tuin worden apart opgebouwd (`bouwDek`, `bouwTuin`) zodat hun beweging niet opnieuw begint.
- `js/geluid.js` – wind, krekels en kleine effecten, nagemaakt in code.
- `css/app.css` – opmaak. Het scherm is 390 punten breed en wordt als geheel geschaald; de hoogte beweegt mee met de telefoon (700 tot 844).
- `tests/eerste-minuut.js` – loopt de zeven stappen van "De eerste minuut" na op drie schermmaten. Draai dit na elke wijziging en bekijk de schermafbeeldingen.

Nog niet gebouwd (staat wel in het prototype): zijwaarts wandelen door de tuin. Het winkeltje zit in de demo zonder betalen: alles is gratis te proberen. Het diertje bij het bankje en het handschrift-lettertype staan er niet in.

Delen en afschermen zitten in de demo, maar het delen is nagespeeld: de ander "accepteert" vanzelf na een paar seconden en er wordt niets verstuurd. De pincode van de demo is 1234 (te wijzigen in het menu).

## Werkwijze

- De eigenaar is Nederlandstalig; antwoord in het Nederlands, kort en met het antwoord eerst.
- Geef bij elke wijziging ook kort je eigen feedback en een paar suggesties (eigenaar, 7 december 2026).
- Het prototype is "blind" gebouwd en nooit op een echt scherm gecontroleerd. Posities (schepje, diertjes, dagboek op het bankje, wolkhoogtes), blazen in de microfoon, vasthouden-om-te-spreken, bladeren met vegen en de geluiden zijn **ongetest**: controleer ze in de browser.
