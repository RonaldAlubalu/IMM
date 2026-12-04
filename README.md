# In My Memory

Werktitel voor een rustige app om herinneringen vast te houden, gedachten los te laten en zware dingen een plekje te geven.

## Wat zit erin

| Map | Inhoud |
|---|---|
| `index.html`, `css/`, `js/` | **De demo.** Open `index.html` in een browser (dubbelklik werkt) |
| `tests/` | Loopt "De eerste minuut" na in een echte browser |
| `CLAUDE.md` | Korte context en vaste regels; Claude Code leest dit automatisch |
| `docs/concept.md` | Het volledige concept, besluiten, bouwopdracht, Gemini-prompts, marketing |
| `prototype/` | Het interactieve prototype als naslag + `blob-map.json` |
| `assets/achtergronden/` | Lucht en tuin, dag en nacht |
| `assets/wolken/` | Wolkvormen (uitgeknipt, doorzichtig) |
| `assets/weer/` | Regen- en donderwolk, zon, maan, ster, regenboog, paraplu, wind, blad |
| `assets/tuin/` | Plantjes, bordje, gieter, schepje, dagboek |
| `assets/dieren/` | Roodborstje, konijn, vlinder, uil, vuurvliegje |
| `assets/iconen/` | Muntje |
| `assets/origineel-gemini/` | De oorspronkelijke Gemini-afbeeldingen (bron voor nieuwe uitsnedes) |

## De demo bekijken

Dubbelklik op `index.html`. Op een computer staat de demo in een telefoonkader; op een telefoon vult hij het scherm. Er is geen server en geen installatie nodig. Wat je invult blijft in je eigen browser; in het menu staat "Demo opnieuw beginnen".

Alle schermteksten en voorbeeldwolkjes staan in `js/teksten.js`.

Nalopen of alles nog werkt: `node tests/eerste-minuut.js` (vraagt Playwright). De schermafbeeldingen komen in `tests/beeld/`.

## Beginnen met Claude Code

Open deze map in Claude Code en zeg bijvoorbeeld:

> Lees CLAUDE.md en docs/concept.md en bouw de demo volgens de bouwopdracht. Gebruik prototype/Main.dc.html als voorbeeld voor gedrag en uiterlijk.
