# Pretpark Tycoon

Een pretparkspel in de stijl van RollerCoaster Tycoon dat in de browser draait, ook op een telefoon. Alles staat in één bestand: `index.html`.

## Spelen

- **Als app:** open de GitHub-link op je telefoon en kies *Zet op beginscherm* (iPhone, Safari) of *App installeren* (Android, Chrome). Daarna werkt het ook offline.

- Open `index.html` in je browser, of
- zet GitHub Pages aan (Settings → Pages → branch `main`, map `/root`) en speel via `https://thenosh.github.io/pretpark-tycoon/`.

## Hoe het werkt

- Leg paden vanaf de ingang en bouw attracties en kraampjes direct naast een pad.
- Attracties: draaimolen, reuzenrad, spookhuis, botsauto's, minigolf, schommelschip, vrije val, achtbaan.
- Kraampjes en inrichting: patat, ijs, limonade, toilet, prullenbak, bankje, fontein, bloemen, bomen.
- Bezoekers krijgen honger, dorst en moeten naar de wc. Ze betalen, staan zichtbaar in de rij, worden misselijk en laten afval achter.
- Attracties slijten en gaan kapot; monteurs repareren en onderhouden ze.
- Stel prijzen en de entreeprijs in, neem schoonmakers en monteurs aan, sluit een lening af en start reclamecampagnes.
- Het overzicht "Mening" laat gebundeld zien wat alle bezoekers vinden.
- **Zelf achtbanen bouwen:** leg de baan tegel voor tegel (omhoog, vlak, omlaag) en sluit hem bij het station. Spanning, heftigheid en topsnelheid worden berekend.
- **Weer en seizoenen:** zon, bewolking en regen per dag, met temperatuur. In de herfst kleuren de bomen.
- **Dag en nacht:** 's avonds gaan de lampen, attracties en de ingang branden.
- **Souvenirs:** ballonnen, petten en paraplu's bij regen. Met een geldautomaat kunnen bezoekers bijpinnen.
- **Geld:** inkoopkosten voor kramen, een overzicht per maand en de winst per attractie.
- **Onderzoek:** nieuwe attracties en kramen komen vrij met een onderzoeksbudget.
- **Geluid:** kermismuziek en effecten (kassa, gegil, regen), aan en uit te zetten onder Park.
- **Achtbaanstukken:** kettinglift, rem, boost, looping en kurkentrekker. De bouwer waarschuwt als de trein ergens te langzaam is.
- **Water:** graaf meren; een pad over water wordt een brug. Nieuwe attractie: wildwaterbaan.
- **Team:** schoonmakers, monteurs, entertainers (een beer die wachtrijen vrolijk houdt) en beveiligers tegen vandalisme.
- **Prijzen en vuurwerk:** aan het eind van elk seizoen worden prijzen uitgereikt met een bonus. Een vuurwerkshow koop je onder Park.
- **Spellen:** zoveel parken als je wilt, elk automatisch opgeslagen. Je kunt laden, een kopie opslaan, wissen, een nieuw park beginnen en een park delen via een code.
- **Scenario's:** Groene weide, Zonnig strand, Diep bos en Woestijn, elk met een eigen kaart, eigen weer en een eigen doel.
- **Moeilijkheid:** makkelijk, normaal of moeilijk (startgeld, kosten en hoe kritisch bezoekers zijn).
- **Uitdagingen:** 12 tussendoelen met een geldbeloning.
- **Uitleg voor beginners** en een **kaartje** rechtsboven om snel door je park te gaan.
- **Achtbanen:** 1 tot 3 treinen, 6 kleuren en een grafiek van snelheid en hoogte.
- **Hoogteverschil:** grond ophogen en afgraven (tabblad Land). Paden met één niveau verschil worden trappen, gebouwen staan op vlakke grond en achtbanen gaan door heuvels heen via tunnels.
- **Schuine bochten:** achtbaanstukken mogen ook schuin; bochten worden vloeiend getekend en haakse bochten op snelheid zijn heftiger.
- **Gezinnen:** bezoekers komen alleen, als stel of als gezin. Kinderen zijn kleiner, betalen halve entree, mogen niet in heftige attracties en zijn dol op rustige.

Bediening: tik om te bouwen of te bekijken, sleep met het padgereedschap om paden te leggen, en schuif of zoom met twee vingers (of de muis en het scrollwiel).

Je voortgang wordt opgeslagen in de localStorage van je browser. Gebruik een parkcode om een park naar een ander apparaat over te zetten.

## Opbouw van de code

| Bestand | Inhoud |
|---|---|
| `index.html` | De pagina: bovenbalk, speelveld, vensters en werkbalk |
| `style.css` | Alle opmaak |
| `core.js` | Constanten, soorten gebouwen, scenario's, spelstand, opslaan en laden |
| `sound.js` | Kermismuziek en geluidseffecten |
| `sim.js` | Bezoekers, attracties, personeel, weer, geld, onderzoek en prijzen |
| `draw.js` | Tekenen van landschap, gebouwen, achtbanen, nacht, weer en vuurwerk |
| `ui.js` | Werkbalk, vensters, achtbaanbouwer, invoer, uitleg en kaartje |
| `main.js` | Opstarten |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Installeren als app en offline spelen |
| `test_spel.py` | Automatische testset (66 controles) |

## Testen

```
pip install playwright && playwright install chromium
python3 test_spel.py
```
