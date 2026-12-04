# Prototype

`Main.dc.html` is het interactieve prototype zoals het in de ontwerpomgeving van Claude draaide.

**Het draait niet los.** Het bestand gebruikt een eigen opmaak (`<x-dc>`, `{{…}}`, `<sc-if>`, `<sc-for>`) en een runtime (`support.js`) die hier niet bij zit. Gebruik het als naslag:

- **Opmaak** (bovenste deel): de schermen, lagen, maten, kleuren en keyframes.
- **Logica** (`class Component extends DCLogic`): `state` is de beginstand, `renderVals()` berekent alles wat getoond wordt en bevat alle handelingen. Hier staan ook de demoteksten, de voorbeeldwolkjes en het geluid (Web Audio).

## Afbeeldingen

In het prototype staan afbeeldingen als `/_blob/<id>`. Welke id bij welk bestand in `assets/` hoort staat in `blob-map.json`.

## Opbouw van het scherm

- Eén "wereld" van 390 × 1688: luchttegel boven, tuintegel onder; schuift omhoog/omlaag tussen Lucht en Tuin.
- Dag en nacht zijn twee afbeeldingen die in elkaar overvloeien.
- Daarboven: wolkjes, verre wolkjes ("···"), weerlagen (regen, flits), zon/maan, diertjes, plantjes met bordjes.
- Vaste lagen: bovenbalk (muntjes, menu), windknopje, onderbalk, en de overlays (wolkje open, dagboek, schrijfvel, menu, winkeltje, hulp, welkom, pincode, ademmoment).
