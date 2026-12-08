/* Loopt "De eerste minuut" uit docs/concept.md na in een echte browser.
   Gebruik: node tests/eerste-minuut.js   (Playwright moet geïnstalleerd zijn)
   Schermafbeeldingen komen in tests/beeld/. */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const url = 'file://' + path.join(__dirname, '..', 'index.html');
const uit = path.join(__dirname, 'beeld');
fs.mkdirSync(uit, { recursive: true });
let fouten = 0;
const ok = (wat, goed) => { console.log((goed ? 'goed  ' : 'FOUT  ') + wat); if (!goed) fouten++; };

(async () => {
  const browser = await chromium.launch();
  const maten = [['telefoon', { width: 390, height: 844 }], ['kleinetelefoon', { width: 360, height: 640 }], ['computer', { width: 1280, height: 900 }]];
  for (const [naam, viewport] of maten) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, hasTouch: naam !== 'computer', reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const js = []; page.on('pageerror', (e) => js.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') js.push(m.text()); });
    await page.clock.install({ time: new Date('2026-06-15T14:00:00') });
    await page.goto(url);
    const foto = (n) => page.screenshot({ path: path.join(uit, naam + '-' + n + '.png') });
    const tekst = (t) => page.getByText(t, { exact: false }).first();
    // Bladeren naar de volgende herinnering; een hoofdstukblad ertussen slaan we over
    const volgende = async () => { await page.getByRole('button', { name: 'Volgende' }).click(); if (await page.locator('.tussenblad').count()) await page.getByRole('button', { name: 'Volgende' }).click(); };
    const munten = async () => +(await page.locator('#munten span').textContent());
    console.log('\n== ' + naam + ' ==');

    // Eerste start: de melding over hulp
    ok('welkom met hulpmelding', await tekst('geen vervanging van professionele hulp').isVisible());
    ok('welkom: melding dat dit een testversie is', await tekst('Dit is een testversie').isVisible() && await page.locator('#welkom .groteknop.warm').evaluate((b) => b.getBoundingClientRect().bottom <= innerHeight));
    await foto('0-welkom');
    await page.getByRole('button', { name: 'Ik begrijp het' }).click();

    // 1. De lucht met voorbeeldwolkjes, zon, muntjes
    ok('1 vier wolkjes met een flard tekst', await page.locator('.flard').count() === 4);
    ok('1 wolkje van de lucht zelf: haiku, gedichtje of zacht woord', ['Een haiku', 'Een gedichtje', 'Een zacht woord'].includes((await page.locator('.eigenlucht').innerText()).trim()));
    ok('1 tien wolkjes van de lucht om af te wisselen', await page.evaluate(() => window.VOORBEELD.luchtpost.length === 10 && new Set(window.VOORBEELD.luchtpost.map((k) => k[1])).size === 10));
    ok('1 lucht en tuin lopen in elkaar over', await page.locator('#naad').count() === 1);
    ok('1 de zon schijnt overdag', +(await page.locator('#zon').evaluate((e) => getComputedStyle(e).opacity)) === 1);
    ok('1 twaalf muntjes', await munten() === 12);
    await foto('1-lucht');

    // 2. Een wolkje openen met een penny, regenboog sturen, een ander wegblazen
    await page.locator('.wolk:has(.flard)').first().click();
    ok('2 wolkje open, hele gedachte te lezen', await tekst('zonder zijwieltjes.').isVisible());
    ok('2 kostte één muntje', await munten() === 11);
    await foto('2-wolkje-open');
    await page.getByRole('button', { name: 'Regenboog' }).click();
    ok('2 regenboog verstuurd', await tekst('Regenboog, verstuurd zonder naam').isVisible());
    await page.getByRole('button', { name: 'Sluiten' }).click();
    await page.locator('.wolk:has(.flard)').nth(1).click();
    await page.getByRole('button', { name: 'Wegblazen' }).click();
    ok('2 tweede wolkje weggeblazen', await page.locator('.wolk.weg:has(.flard)').count() === 1);

    // 3 + 4 + 5. Deelknop, typen, loslaten als wolk
    await page.locator('#deel').click();
    await page.locator('#schrijfveld').fill('Vandaag rook het buiten naar pas gemaaid gras.');
    await foto('3-schrijven');
    await page.getByRole('button', { name: 'Loslaten als wolk' }).click();
    ok('5 eigen wolkje heeft een warm randje', await page.locator('.eigenwolk').isVisible());
    ok('5 eigen wolkje drijft mee', await page.locator('.flard', { hasText: 'Vandaag rook het buiten' }).isVisible());
    ok('5 twee muntjes verdiend', await munten() === 12);
    await foto('5-eigen-wolkje');
    await page.clock.runFor(9000);
    ok('5 bericht: iemand stuurde een regenboog', await tekst('Iemand stuurde je wolkje een regenboog').isVisible());

    // 6. Naar de tuin, het dagboek op het bankje
    await page.getByRole('button', { name: 'Tuin', exact: true }).click();
    await page.waitForTimeout(300);
    ok('6 dagboek ligt op het bankje', await page.locator('#boek').isVisible());
    ok('6 thee op het bankje: Anna heeft iets gedeeld', await page.getByRole('button', { name: 'Anna heeft iets met je gedeeld. Open het in je dagboek' }).isVisible());
    await foto('6-tuin');
    await page.locator('#boek').click();
    ok('6 dagboek opent meteen, zonder omslag', await page.locator('.omslag').count() === 0);
    ok('6 geen tussenblad bij een hoofdstuk met één herinnering', await page.locator('.tussenblad').count() === 0);
    ok('6 dagboek open met levenslijn', await tekst('1 van 4').isVisible());
    ok('6 eerste bladzijde: geen pijltje terug', await page.locator('.blader .zij').first().evaluate((e) => getComputedStyle(e).visibility) === 'hidden');
    await foto('6-dagboek');
    // Delen en privé: een gedeelde herinnering van Anna, een afgeschermde bladzijde, zelf delen
    await page.getByRole('button', { name: 'Meer…' }).click();
    await page.getByRole('button', { name: 'Deel met…' }).click();
    await page.getByRole('button', { name: /^Opa/ }).click();
    ok('delen: wacht tot de ander accepteert', await tekst('Gedeeld met Opa · nog niet geaccepteerd').isVisible());
    await page.clock.runFor(7500);
    ok('delen: de ander voegt een eigen stuk en één foto toe', await tekst('aanvulling van Opa').isVisible() && await page.getByAltText('Foto van Opa bij deze herinnering').isVisible());
    await foto('6-gedeeld');
    await volgende();
    ok('delen: Anna wil een herinnering delen', await tekst('Anna wil deze herinnering met je delen.').isVisible());
    await page.getByRole('button', { name: 'Accepteren' }).click();
    ok('delen: na het antwoord is de thee van het bankje', await page.locator('#thee').count() === 0);
    await page.locator('#mijndeel').fill('Ik weet vooral nog dat mijn slaapzak nat was.');
    await page.locator('.blok input[type=file]').setInputFiles(path.join(__dirname, '..', 'assets', 'achtergronden', 'lucht-dag.jpg'));
    await page.locator('.blok .duim img').waitFor();
    await page.getByRole('button', { name: 'Mijn deel toevoegen' }).click();
    ok('delen: mijn deel staat erbij', await tekst('Jouw deel').isVisible() && await tekst('mijn slaapzak nat was').isVisible() && await page.getByAltText('Jouw foto bij deze herinnering').isVisible());
    await foto('6-gedeeld-door-anna');
    await volgende();
    ok('privé: bladzijde is afgeschermd, titel verborgen', await tekst('Deze bladzijde is afgeschermd').isVisible() && await tekst('De Elfstedentocht').count() === 0);
    await foto('6-afgeschermd');
    await page.getByRole('button', { name: 'Openen met pincode' }).click();
    for (const c of '1111') await page.getByRole('button', { name: 'Cijfer ' + c }).click();
    ok('privé: verkeerde pincode opent niet', await tekst('Dat klopt niet').isVisible());
    await foto('6-pincode');
    await page.getByRole('button', { name: 'Pincode vergeten?' }).click();
    await page.getByRole('button', { name: 'Stuur mij een code' }).click();
    await foto('6-pincode-vergeten');
    await page.getByRole('button', { name: 'Nieuwe pincode kiezen' }).click();
    for (const c of '4321') await page.getByRole('button', { name: 'Cijfer ' + c }).click();
    ok('privé: na pincode vergeten blijft de bladzijde dicht', await tekst('Deze bladzijde is afgeschermd').isVisible());
    await page.getByRole('button', { name: 'Openen met pincode' }).click();
    for (const c of '4321') await page.getByRole('button', { name: 'Cijfer ' + c }).click();
    ok('privé: juiste pincode opent de bladzijde', await tekst('De Elfstedentocht').isVisible() && await tekst('afgeschermd met pincode').isVisible());
    await volgende();
    ok('6 "Waar was je toen?": de WK-finale van 2010', await tekst('De WK-finale tegen Spanje').isVisible() && (await page.locator('.vorm-speciaal .knipsel').innerText()).replace(/\s+/g, ' ').toLowerCase().includes('11 juli 2010'));
    await foto('6-wk-finale');
    await page.getByRole('button', { name: 'Inhoud' }).click();
    ok('6 inhoudspagina met hoofdstukken', await page.getByRole('button', { name: 'Tijdlijn' }).isVisible());
    await foto('6-inhoud');
    await page.getByRole('button', { name: 'Terug', exact: true }).click();
    await page.getByRole('button', { name: 'Sluiten' }).click();
    await page.waitForTimeout(300);

    // 7. In de tuin staat een bloem met een bordje; iets een plekje geven en weer opgraven
    ok('7 bloem met bordje', await page.locator('.plant', { hasText: 'Dankbaar moment' }).isVisible());
    await page.locator('#schep').click();
    await page.locator('#schrijfveld').fill('De dag dat ik afscheid nam van mijn werk.');
    await page.getByRole('button', { name: 'Geef het een plekje in de tuin' }).click();
    await foto('7-bordje-kiezen');
    await page.getByRole('dialog').getByRole('button', { name: 'Zwaar moment' }).click();
    ok('7 nieuw plekje begint als zaadje, met bordje', await page.locator('.plant', { hasText: 'Zwaar moment' }).count() === 2 && await page.locator('.plant', { hasText: 'Zwaar moment' }).last().locator('img').getAttribute('src').then((s) => s.includes('zaadje')));
    await foto('7-tuin-met-plekje');
    await page.locator('.plant', { hasText: 'Zwaar moment' }).last().click();
    ok('7 opgraven toont de tekst', await tekst('afscheid nam van mijn werk').isVisible());
    await foto('7-opgegraven');
    await page.getByRole('button', { name: 'Loslaten als wolk' }).click();
    ok('7 loslaten vraagt eerst om bevestiging', await tekst('Weet je het zeker?').isVisible());
    await page.getByRole('button', { name: 'Nee, bewaren' }).click();
    await page.getByRole('button', { name: 'Water geven' }).click();
    ok('7 één keer water: een spruitje', await page.locator('.plant', { hasText: 'Zwaar moment' }).last().locator('img').getAttribute('src').then((s) => s.includes('sprietje')));
    await page.locator('.plant', { hasText: 'Zwaar moment' }).last().click();
    await page.getByRole('button', { name: 'Water geven' }).click();
    await page.locator('.plant', { hasText: 'Zwaar moment' }).last().click();
    await page.getByRole('button', { name: 'Water geven' }).click();
    ok('7 drie keer water: het spruitje is een bloem', await page.locator('.plant', { hasText: 'Zwaar moment' }).last().locator('img').getAttribute('src').then((s) => s.includes('bloem')));
    await foto('7-gegroeid');
    for (let k = 0; k < 2; k++) { await page.locator('.plant', { hasText: 'Zwaar moment' }).last().click(); await page.getByRole('button', { name: 'Water geven' }).click(); }
    ok('7 vijf keer water: de bloem is een struikje', await page.locator('.plant', { hasText: 'Zwaar moment' }).last().locator('img').getAttribute('src').then((s) => s.includes('struik')));
    await foto('7-struikje');

    // Vegen met een vinger (of slepen met de muis): omlaag naar de lucht, omhoog naar de tuin
    const veeg = async (x1, y1, x2, y2) => {
      if (naam === 'computer') { await page.mouse.move(x1, y1); await page.mouse.down(); await page.mouse.move(x2, y2, { steps: 6 }); await page.mouse.up(); return; }
      const cdp = await ctx.newCDPSession(page), punt = (x, y) => [{ x, y, id: 1 }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: punt(x1, y1) });
      for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: punt(x1 + (x2 - x1) * i / 6, y1 + (y2 - y1) * i / 6) });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    const mx = viewport.width / 2, my = viewport.height / 2;
    const wissel = () => page.locator('#onder .balkknop').last().textContent();
    await veeg(mx, my - 150, mx, my + 150);
    ok('vegen omlaag brengt je naar de lucht', (await wissel()).trim() === 'Tuin');
    await veeg(mx, my + 150, mx, my - 150);
    ok('vegen omhoog brengt je naar de tuin', (await wissel()).trim() === 'Lucht');

    // Vasthouden op de deelknop opent het schrijfvel om in te spreken
    const d = await page.locator('#deel').boundingBox();
    await page.mouse.move(d.x + d.width / 2, d.y + d.height / 2); await page.mouse.down(); await page.clock.runFor(700); await page.mouse.up();
    ok('vasthouden opent het schrijfvel', await page.locator('#schrijfveld').isVisible());
    await page.getByRole('button', { name: 'Annuleren' }).click();

    // Bewaren in het dagboek, en alles blijft na herladen
    await page.locator('#deel').click();
    await page.locator('#schrijfveld').fill('Mijn eerste fiets was rood en veel te groot.');
    await page.getByRole('button', { name: 'Bewaren in het dagboek' }).click();
    await page.getByRole('button', { name: 'Ongeveer mijn leeftijd' }).click();
    await page.locator('#mleeftijd').fill('6 jaar');
    await page.locator('#mjaar').fill('1971');
    await page.locator('#mtitel').fill('De rode fiets');
    await page.locator('input[type=file]').setInputFiles(path.join(__dirname, '..', 'assets', 'achtergronden', 'tuin-dag.jpg'));
    await page.locator('.fotorij img').waitFor();
    await page.locator('input[type=file]').setInputFiles([path.join(__dirname, '..', 'assets', 'achtergronden', 'lucht-dag.jpg'), path.join(__dirname, '..', 'assets', 'achtergronden', 'tuin-nacht.jpg')]);
    await page.locator('.fotorij img').nth(2).waitFor();
    ok('drie foto\'s gekozen', await page.locator('.fotorij img').count() === 3);
    await page.locator('#mbij').fill('De tuin van vroeger');
    await page.getByRole('button', { name: 'Vrienden' }).click();
    await foto('8-bewaren');
    await page.getByRole('button', { name: 'Opslaan in het dagboek' }).click();
    ok('dagboek opent op de nieuwe bladzijde', await tekst('De rode fiets').isVisible() && await tekst('rond 1977').isVisible());
    ok('zichtbaarheid staat op de bladzijde', await tekst('Zichtbaar voor mijn vrienden').isVisible());
    ok('de foto staat als plakboek op de bladzijde', await page.locator('.vorm-plakboek .plak img').first().isVisible());
    ok('de extra foto\'s staan erbij', await page.locator('.plak.klein img').count() === 2);
    await foto('8-plakboek');
    await page.getByRole('button', { name: 'Meer…' }).click();
    await page.getByRole('button', { name: 'Wijzigen' }).click();
    await page.getByRole('button', { name: 'Foto groot' }).click();
    ok('wijzigen toont de foto\'s', await page.locator('.fotorij img').count() === 3);
    await page.getByRole('button', { name: 'Foto 3 weghalen' }).click();
    await page.getByRole('button', { name: 'Opslaan', exact: true }).click();
    ok('sjabloon omzetten naar Foto groot', await page.locator('.vorm-fotogroot .foto').first().isVisible());
    ok('Foto groot toont de andere foto eronder, de weggehaalde is weg', await page.locator('.fotos img').count() === 1);
    await foto('8-fotogroot');
    if (naam !== 'computer') {
      const b = await page.locator('.leesvlak').boundingBox();
      await veeg(b.x + b.width - 40, b.y + 60, b.x + 40, b.y + 60);
      ok('vegen in het dagboek slaat de bladzijde om', await tekst('3 van 5').isVisible());
    }
    await foto('8-nieuwe-bladzijde');
    await page.reload();
    ok('na herladen geen welkom meer', await page.getByRole('button', { name: 'Ik begrijp het' }).count() === 0);
    await page.getByRole('button', { name: 'Dagboek', exact: true }).click();
    ok('tussenblad bij twee herinneringen in een hoofdstuk', (await page.locator('.tussenblad h2').innerText()) === 'Kindertijd');
    await foto('6-hoofdstuk');
    await volgende();
    ok('na herladen staat het moment er nog', await tekst('1 van 5').isVisible());
    // Leeslint: leg het op de tweede bladzijde, sluit, en het dagboek gaat daar weer open
    await volgende();
    await page.getByRole('button', { name: 'Leg het leeslint hier' }).click();
    await page.getByRole('button', { name: 'Sluiten' }).click();
    await page.getByRole('button', { name: 'Dagboek', exact: true }).click();
    ok('leeslint: het dagboek opent waar het lint ligt', await tekst('2 van 5').isVisible() && await page.locator('.leeslint.hier').isVisible());
    await foto('8-leeslint');
    await page.getByRole('button', { name: 'Sluiten' }).click();

    // Het weer bij mij: storm
    await page.getByRole('button', { name: 'Menu en account' }).click();
    await page.locator('.weerknop', { hasText: 'Storm' }).click();
    ok('storm: bericht en drie regen- en donderwolkjes', await tekst('Het stormt bij jou').isVisible() && await page.locator('#dek .wolk .flard').count() === 3);
    await page.waitForTimeout(400);
    await foto('8-storm');
    await page.locator('#deel').click();
    await page.locator('#schrijfveld').fill('Ik ben het zo zat.');
    await page.getByRole('button', { name: 'Laat het wegflitsen' }).click();
    ok('storm: wegflitsen, niet gedeeld en niet bewaard', await tekst('Weg. Niet gedeeld, niet bewaard.').isVisible());
    await page.locator('#stormknop').click();
    await page.waitForTimeout(300);
    if (await page.locator('#stormknop').isVisible()) await page.locator('#stormknop').click();
    ok('storm weggeblazen', await tekst('Je blies de storm weg').isVisible() && !(await page.locator('#stormknop').isVisible()));
    await page.getByRole('button', { name: 'Menu en account' }).click();
    await page.locator('.weerknop', { hasText: 'Zon' }).click();
    await page.waitForTimeout(400);
    await foto('8-zon');

    // Vragen die iets oproepen: kies een vraag in het dagboek en begin te vertellen
    await page.getByRole('button', { name: 'Dagboek', exact: true }).click();
    await page.getByRole('button', { name: 'Inhoud' }).click();
    ok('inhoud: hoofdstukken als tussenkop, bladzijden goed genummerd', await tekst('Kindertijd').isVisible() && await page.getByText('undefined').count() === 0);
    ok('inhoud: bij elke herinnering staat het jaar', (await page.locator('.inhoudregel small').allInnerTexts()).some((t) => t === '1997') && (await page.locator('.inhoudregel small').allInnerTexts()).every((t) => /\d{4}|jaar/.test(t)));
    ok('inhoud: lintje bij de bladzijde waar het leeslint ligt', await page.locator('.inhoudregel.hier .lintje').count() === 1);
    ok('inhoud: zes tegels, geen tellers', await page.locator('.tegelknop').count() === 6 && !/\d/.test((await page.locator('.tegels').innerText())));
    await foto('6-inhoud');
    await page.getByRole('button', { name: /^Terugblik/ }).click();
    ok('terugblik: wat jij deed, met echte getallen', await page.locator('.teltegel', { hasText: /losgelaten/ }).locator('b').innerText().then((t) => /^\d+$/.test(t)) && await page.locator('.teltegel', { hasText: /bewaard/ }).isVisible());
    ok('terugblik: foto\'s uit het dagboek', await page.locator('.terugfotos img').count() >= 1);
    await foto('8-terugblik');
    await page.getByRole('button', { name: 'Terug', exact: true }).click();
    await page.getByRole('button', { name: 'Vragen', exact: true }).click();
    await foto('8-vragen');
    await page.getByRole('button', { name: 'Wat was je eerste huisdier?' }).click();
    ok('vraag staat boven het schrijfveld', await page.getByRole('dialog').getByText('Wat was je eerste huisdier?').isVisible());
    await foto('8-vraag-schrijven');
    await page.locator('#schrijfveld').fill('Een zwart katje dat Moortje heette.');
    await page.getByRole('button', { name: 'Bewaren in het dagboek' }).click();
    ok('vraag: bij het bewaren staat "Ik weet het jaar" al gekozen', await page.locator('.twee .keuze.gekozen').first().innerText() === 'Ik weet het jaar' && await page.locator('#mwelkjaar').isVisible());
    await page.locator('#mwelkjaar').fill('1984');
    await foto('8-vraag-jaar');
    await page.getByRole('button', { name: 'Opslaan in het dagboek' }).click();
    ok('vraag: op de bladzijde staat alleen het jaar', await tekst('Mijn eerste huisdier').isVisible() && (await page.locator('.bladzijde .etiket').first().innerText()).trim() === '1984');
    await foto('8-vraag-bladzijde');
    // Beantwoorde vraag krijgt een zacht vinkje en opent de bladzijde; een leeg jaar wordt "Ergens vroeger"
    await page.getByRole('button', { name: 'Inhoud' }).click();
    await page.getByRole('button', { name: 'Vragen', exact: true }).click();
    ok('vraag: beantwoorde vraag heeft een vinkje', await page.locator('.hoofdstuk.regel.af .vinkje').count() === 1);
    await foto('8-vragen-vinkje');
    await page.getByRole('button', { name: /^Wat was je eerste huisdier/ }).click();
    ok('vraag: tik op een beantwoorde vraag opent de bladzijde', await tekst('Een zwart katje dat Moortje heette.').isVisible());
    await page.getByRole('button', { name: 'Inhoud' }).click();
    await page.getByRole('button', { name: 'Vragen', exact: true }).click();
    await page.getByRole('button', { name: 'Wat was je eerste fiets?' }).click();
    await page.locator('#schrijfveld').fill('Een blauwe met zijwieltjes.');
    await page.getByRole('button', { name: 'Bewaren in het dagboek' }).click();
    await page.getByRole('button', { name: 'Opslaan in het dagboek' }).click();
    ok('vraag: zonder jaar staat er "Ergens vroeger"', await tekst('Een blauwe met zijwieltjes.').isVisible() && (await page.locator('.bladzijde .etiket').first().innerText()).trim().toLowerCase() === 'ergens vroeger');
    ok('vraag: de vraag staat klein op de bladzijde', await page.locator('.bladzijde .vraagregel').innerText() === 'Wat was je eerste fiets?');
    await foto('8-vraag-vroeger');
    await page.getByRole('button', { name: 'Meer…' }).click();
    ok('vraag: knop om nog iets te vertellen', await page.getByRole('button', { name: 'Nog iets vertellen bij deze vraag' }).isVisible());
    await foto('8-vraag-meer');
    await page.getByRole('button', { name: 'Wijzigen' }).click();
    await page.locator('#bjaar').fill('1979');
    await foto('8-vraag-jaar-alsnog');
    await page.getByRole('button', { name: 'Opslaan', exact: true }).click();
    ok('vraag: alsnog een jaar bij "Ergens vroeger"', await tekst('Een blauwe met zijwieltjes.').isVisible() && (await page.locator('.bladzijde .etiket').first().innerText()).trim() === '1979');
    await page.getByRole('button', { name: 'Nog iets vertellen bij deze vraag' }).click();
    ok('vraag: nog iets vertellen opent het schrijfvel met de vraag', await page.locator('[data-rol=kies], .vel').getByText('Wat was je eerste fiets?').first().isVisible());
    await page.getByRole('button', { name: 'Annuleren' }).click();
    await page.getByRole('button', { name: 'Sluiten' }).click();
    // Afdrukken: eerst zien wat je krijgt, sober (gratis) naast je eigen opmaak (bij het abonnement)
    await page.getByRole('button', { name: 'Dagboek', exact: true }).click();
    await page.getByRole('button', { name: 'Inhoud' }).click();
    await page.getByRole('button', { name: /Afdrukken of boek maken/ }).click();
    await page.waitForFunction(() => [...document.querySelectorAll('.drukproef img')].every((i) => i.complete));
    ok('afdrukken: twee voorbeelden naast elkaar, sober staat gekozen', await page.locator('.drukproef img').evaluateAll((l) => l.length === 2 && l.every((i) => i.naturalWidth > 0)) && (await page.locator('.drukproef.gekozen').innerText()).includes('gratis'));
    await page.getByRole('button', { name: /Zoals in de app/ }).click();
    ok('afdrukken: eigen opmaak hoort bij het abonnement, met de melding over grote foto\'s', await tekst('nadat je het abonnement hebt afgesloten').isVisible() && await page.getByRole('button', { name: 'Afdrukken in mijn eigen opmaak' }).count() === 1);
    await foto('9-afdrukken');
    await page.locator('[data-rol=afdruk]').getByRole('button', { name: 'Terug' }).click();
    await page.locator('[data-rol=inhoud]').getByRole('button', { name: 'Terug', exact: true }).first().click();
    await page.getByRole('button', { name: 'Sluiten' }).click();
    // Testversie: een reactie schrijven; er wordt niets vanzelf verstuurd
    await page.getByRole('button', { name: 'Menu en account' }).click();
    // Profiel: eerst "Kies een profielfoto", daarna "Wijzig profiel"; een eigen foto of een plaatje, ook uit de setjes
    await page.getByRole('button', { name: 'Wijzig profiel' }).click();
    // De eerste keer een foto kiezen: eerst de uitleg, daarna pas het kiezen; een tweede keer geen uitleg meer
    await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('imm-demo-1')); window.__hadUitleg = !!s.fotoUitleg; });
    await page.locator('[data-rol=profiel] label.fotoknop').click();
    ok('foto: de eerste keer uitleg over verkleinen en versleutelen', await page.locator('[data-rol=fotouitleg]').getByText('versleuteld').isVisible());
    await foto('9-foto-uitleg');
    const kiezer = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Ik begrijp het, kies een foto' }).click();
    await (await kiezer).setFiles(path.join(__dirname, '..', 'assets', 'tuin', 'bloem.png'));
    await page.locator('[data-rol=profiel] .profielrond img').waitFor();
    const kiezer2 = page.waitForEvent('filechooser');
    await page.locator('[data-rol=profiel] label.fotoknop').click();
    await kiezer2;
    ok('foto: de tweede keer geen uitleg meer', await page.locator('[data-rol=fotouitleg]').count() === 0);
    await page.locator('#gprofiel').setInputFiles(path.join(__dirname, '..', 'assets', 'tuin', 'bloem.png'));
    await page.locator('[data-rol=profiel] .profielrond img').waitFor();
    ok('profiel: eigen foto, ook op de menuknop', await page.locator('#menuknop img.profiel').count() === 1 && await page.getByRole('button', { name: 'Weghalen' }).count() === 1);
    ok('profiel: plaatjes uit de tuin open, de setjes van het winkeltje ingeklapt', await page.locator('.kiesdier').count() === 8 && await page.locator('[data-rol=profiel] .setknop').count() === 5);
    await page.locator('[data-rol=profiel]').getByRole('button', { name: 'Lente' }).click();
    await foto('9-profiel');
    await page.getByRole('button', { name: 'lammetje', exact: true }).click();
    await page.getByRole('button', { name: 'uil', exact: true }).click();
    ok('profiel: een plaatje in plaats van een foto', await page.locator('#menuknop img.profiel.diertje').getAttribute('src').then((u) => u.endsWith('uil.png')) && await page.locator('.kiesdier.gekozen').count() === 1);
    await page.locator('#gnaam').fill('Ronald');
    await page.locator('[data-rol=profiel]').getByRole('button', { name: 'Sluiten' }).click();
    ok('profiel: bij je account staan je plaatje, je naam en "Wijzig profiel"', await page.getByRole('button', { name: 'Wijzig profiel' }).count() === 1 && await page.locator('[data-rol=menu] .kiesdier, [data-rol=menu] #gnaam').count() === 0 && (await page.locator('.profielwie').innerText()).includes('Ronald'));
    await foto('9-profiel-menu');
    // De wind: van wie je wolkjes ziet, en of je eigen land meetelt (nooit een plaats)
    await page.getByRole('button', { name: /^De wind komt uit/ }).click();
    ok('wind: uit eigen land geen wolkjes van ver weg', await page.locator('.wolk.ver').count() === 0 && (await page.getByRole('button', { name: /^De wind komt uit/ }).innerText()).includes('Mijn land'));
    await page.getByRole('button', { name: /^De wind komt uit/ }).click();
    await page.getByRole('button', { name: /^De wind komt uit/ }).click();
    ok('wind: uit de hele wereld weer wolkjes van ver weg', await page.locator('.wolk.ver').count() === 3);
    await page.getByRole('button', { name: /^Mijn wolkjes komen uit/ }).click();
    ok('wind: je land niet delen kan', (await page.getByRole('button', { name: /^Mijn wolkjes komen uit/ }).innerText()).includes('Niet delen'));
    await page.locator('[data-rol=menu]').getByRole('button', { name: /^Mijn wolkjes komen uit/ }).scrollIntoViewIfNeeded();
    ok('menu: eigen kopje Lucht en geluid', await page.locator('[data-rol=menu] .kopje', { hasText: 'Lucht en geluid' }).count() === 1);
    await foto('9-wind');
    await page.getByRole('button', { name: /^Mijn wolkjes komen uit/ }).click();
    await page.getByRole('button', { name: /^Vertel wat je ervan vindt/ }).click();
    await page.getByRole('button', { name: 'Versturen' }).click();
    ok('reactie: leeg versturen kan niet', await page.locator('[data-rol=mening]').count() === 1);
    await page.locator('#mening').fill('Fijn rustig. De wolken begreep ik niet meteen.');
    await foto('9-reactie');
    await page.evaluate(() => { window.__gedeeld = ''; navigator.share = (d) => { window.__gedeeld = d.text; return Promise.resolve(); }; });
    await page.getByRole('button', { name: 'Versturen' }).click();
    await page.waitForTimeout(200);
    ok('reactie: gaat naar het deelmenu van het toestel', await page.evaluate(() => window.__gedeeld.includes('De wolken begreep ik niet meteen')) && await page.locator('[data-rol=mening]').count() === 0);
    // Winkeltje: papier en omslag kiezen, en een sticker plakken
    await page.getByRole('button', { name: 'Menu en account' }).click();
    await page.getByRole('button', { name: /^Winkeltje/ }).click();
    await page.getByRole('button', { name: /^Blauw/ }).first().click();
    await page.getByRole('button', { name: /^Hout/ }).click();
    await page.getByRole('button', { name: /^Groen/ }).last().click();
    ok('winkeltje: zeven omslagen met een plaatje', await page.locator('[data-rol=winkel] img.boekje').count() === 7);
    ok('winkeltje: het dagboek op het bankje krijgt de gekozen omslag', (await page.locator('#boek img').getAttribute('src')).endsWith('dagboek-groen.png') && await page.locator('#boek img.sierboek').count() === 1);
    // Een ander landschap: lucht en tuin wisselen, ook 's nachts
    await page.getByRole('button', { name: /^Polder/ }).click();
    ok('winkeltje: landschap eerst bekijken, nog niet gekozen', await page.locator('[data-rol=landproef] .landproef img').count() === 2 && await page.locator('#wereld').evaluate((w) => ![...w.querySelectorAll('img.tegel')].some((i) => (i.getAttribute('src') || '').includes('polder'))));
    await foto('9-landschap-voorbeeld');
    await page.getByRole('button', { name: 'Dit landschap kiezen' }).click();
    ok('winkeltje: landschapknoppen even groot', await page.locator('.keuze.land').evaluateAll((l) => l.length === 5 && l.every((b) => Math.abs(b.offsetWidth - l[0].offsetWidth) < 2 && Math.abs(b.offsetHeight - l[0].offsetHeight) < 2)));
    ok('winkeltje: polder als landschap', await page.locator('#wereld').evaluate((w) => { const u = [...w.querySelectorAll('img.tegel')].map((i) => i.getAttribute('src')).join(' '); return ['lucht-polder.jpg', 'lucht-polder-nacht.jpg', 'tuin-polder.jpg', 'tuin-polder-nacht.jpg'].every((n) => u.includes(n)); }));
    ok('winkeltje: stickersetjes per jaargetij', await page.locator('[data-rol=winkel] .setkop').count() === 6 && await page.locator('[data-rol=winkel] .stickervel img').count() === 42);
    await page.locator('[data-rol=winkel]').evaluate((e) => { e.scrollTop = 0; });
    await foto('9-winkeltje-boven');
    await page.locator('[data-rol=winkel]').evaluate((e) => { e.scrollTop = 9999; });
    await foto('9-winkeltje');
    await page.getByRole('button', { name: 'Sluiten' }).click();
    await page.getByRole('button', { name: 'Tuin', exact: true }).click();
    await page.waitForTimeout(1300);
    await foto('9-tuin-polder');
    await page.getByRole('button', { name: 'Menu en account' }).click();
    await page.getByRole('button', { name: /^Winkeltje/ }).click();
    await page.getByRole('button', { name: /^Tuin/ }).click();
    await page.getByRole('button', { name: 'Dit landschap kiezen' }).click();
    ok('winkeltje: terug naar de eigen tuin', await page.locator('#wereld').evaluate((w) => [...w.querySelectorAll('img.tegel')].some((i) => i.getAttribute('src').endsWith('tuin-dag.jpg'))));
    await page.getByRole('button', { name: 'Sluiten' }).click();
    await page.getByRole('button', { name: 'Lucht', exact: true }).click();
    await page.waitForTimeout(1200);
    await page.getByRole('button', { name: 'Dagboek', exact: true }).click();
    ok('winkeltje: papier en omslag zijn toegepast', await page.locator('#dagboek').evaluate((e) => e.dataset.papier === 'blauw' && e.dataset.omslag === 'groen' && e.dataset.lijst === 'hout'));
    await page.getByRole('button', { name: 'Meer…' }).click();
    await page.getByRole('button', { name: 'Sticker plakken' }).click();
    ok('stickers: setje van dit jaargetij (zomer) staat bovenaan, de rest is ingeklapt', (await page.locator('[data-rol=sticker] .setkop').first().innerText()) === 'Zomer' && await page.locator('[data-rol=sticker] .setknop').count() === 4 && await page.getByRole('button', { name: 'aardbei', exact: true }).isVisible());
    await page.locator('[data-rol=sticker] .setknop', { hasText: 'Winter' }).click();
    ok('stickers: een ander setje openklappen', await page.getByRole('button', { name: 'sneeuwpop', exact: true }).isVisible());
    await foto('9-stickers-kiezen');
    await page.getByRole('dialog').getByRole('button', { name: 'roodborstje', exact: true }).click();
    ok('sticker staat op de bladzijde', await page.getByRole('button', { name: 'Sticker weghalen: roodborstje' }).isVisible());
    await page.locator('.leesvlak').evaluate((e) => { e.scrollTop = 9999; });
    await foto('9-sticker');
    await page.getByRole('button', { name: 'Sticker weghalen: roodborstje' }).click();
    ok('sticker is weer weg', await page.locator('.stickers').count() === 0);
    await page.getByRole('button', { name: 'Sluiten' }).click();
    // Ademmoment: via de zon en via het menu
    await page.locator('#hemel').click({ force: true });
    ok('ademmoment opent via de zon', await page.locator('#adem').isVisible());
    await foto('9-ademmoment');
    await page.locator('#adem').click();
    ok('ademmoment stopt met een tik', await page.locator('#adem').count() === 0);
    // Nacht: maan, sterren, uiltje
    await page.clock.setFixedTime(new Date('2026-06-15T23:30:00'));
    await page.reload();
    ok('nacht: de maan en twee sterren', +(await page.locator('#maan').evaluate((e) => getComputedStyle(e).opacity)) === 1 && await page.locator('.ster').count() === 2);
    await foto('9-nacht-lucht');
    await page.getByRole('button', { name: 'Tuin', exact: true }).click();
    await page.waitForTimeout(300);
    await foto('9-nacht-tuin');
    // Proefstand: een vol dagboek, met ingeklapte hoofdstukken en een zoekveld
    await page.getByRole('button', { name: 'Menu en account' }).click();
    await page.getByRole('button', { name: /Proefstand/ }).click();
    await page.getByRole('button', { name: 'Sluiten' }).click();
    await page.getByRole('button', { name: 'Dagboek', exact: true }).click();
    await page.getByRole('button', { name: 'Inhoud' }).click();
    ok('vol dagboek: hoofdstukken ingeklapt, één open', await page.locator('.hfdgroep').count() >= 4 && await page.locator('.hfdgroep:not(.toe)').count() === 1);
    ok('vol dagboek: dichte hoofdstukken tonen geen regels', await page.locator('.hfdgroep.toe .inhoudregel').first().isHidden());
    await foto('9-vol-inhoud');
    await page.locator('.hfdgroep.toe .hfdknop').first().click();
    ok('vol dagboek: een hoofdstuk klapt open', await page.locator('.hfdgroep:not(.toe)').count() === 2);
    await page.locator('.zoekveld').fill('schaatsen');
    ok('vol dagboek: zoeken toont alleen wat past', await page.locator('.inhoudregel:visible').count() === 5 && await page.locator('.zoekveld').evaluate((e) => e === document.activeElement));
    await foto('9-vol-zoeken');
    await page.locator('.zoekveld').fill('xyzxyz');
    ok('vol dagboek: niets gevonden wordt gezegd', await tekst('Niets gevonden').isVisible());
    await page.locator('.zoekveld').fill('2001');
    await page.locator('.inhoudregel:visible').first().click();
    ok('vol dagboek: een zoekresultaat opent die bladzijde', await tekst('(2001)').first().isVisible());
    // Vol dagboek: ook Tijdlijn, Gedachten en Mensen
    await page.getByRole('button', { name: 'Inhoud' }).click();
    await page.getByRole('button', { name: 'Tijdlijn', exact: true }).click();
    ok('volle tijdlijn: per hoofdstuk ingeklapt, één open', await page.locator('[data-rol=tijdlijn] .hfdgroep').count() >= 4 && await page.locator('[data-rol=tijdlijn] .hfdgroep:not(.toe)').count() === 1);
    await foto('9-vol-tijdlijn');
    await page.getByRole('button', { name: 'Terug', exact: true }).click();
    await page.getByRole('button', { name: 'Gedachten', exact: true }).click();
    ok('veel gedachten: per maand ingeklapt, de nieuwste open', await page.locator('[data-rol=gedachten] .hfdgroep').count() >= 10 && await page.locator('[data-rol=gedachten] .hfdgroep:not(.toe)').count() === 1);
    await page.locator('[data-rol=gedachten] .zoekveld').fill('bakker');
    ok('veel gedachten: zoeken toont alleen wat past', await page.locator('[data-rol=gedachten] [data-zoek]:visible').count() === 10);
    await foto('9-vol-gedachten');
    await page.getByRole('button', { name: 'Terug', exact: true }).click();
    await page.getByRole('button', { name: 'Mensen', exact: true }).click();
    ok('veel mensen: op alfabet met zoekveld', await page.locator('[data-rol=mensen] .persoonrij').count() === 22 && (await page.locator('[data-rol=mensen] .persoonrij').first().innerText()).startsWith('Anna'));
    await page.locator('[data-rol=mensen] .zoekveld').fill('oma');
    ok('veel mensen: zoeken op naam', await page.locator('[data-rol=mensen] .persoonrij:visible').count() === 1);
    await foto('9-vol-mensen');
    await page.getByRole('button', { name: 'Terug', exact: true }).click();
    await page.getByRole('button', { name: 'Terug', exact: true }).click();
    await page.getByRole('button', { name: 'Sluiten' }).click();
    // De vlinder zit op een bloem
    await page.clock.setFixedTime(new Date('2026-06-15T14:00:00'));
    await page.reload();
    await page.getByRole('button', { name: 'Tuin', exact: true }).click();
    await page.getByRole('button', { name: 'Menu en account' }).click();
    for (let i = 0; i < 3 && !(await page.getByRole('button', { name: /Diertje bij het bankje/ }).innerText()).includes('Vlinder'); i++) await page.getByRole('button', { name: /Diertje bij het bankje/ }).click();
    await page.getByRole('button', { name: 'Sluiten' }).click();
    await page.waitForTimeout(300);
    ok('vlinder zit op een bloem', await page.evaluate(() => {
      const v = document.getElementById('vlinder').getBoundingClientRect(), m = v.left + v.width / 2;
      return [].some.call(document.querySelectorAll('.plant img'), (b) => { const r = b.getBoundingClientRect(); return /bloem/.test(b.src) && m > r.left && m < r.right && Math.abs(v.bottom - r.top) < 40 * r.width / 62; });
    }));
    await foto('9-vlinder');
    await page.clock.setFixedTime(new Date('2026-06-15T23:30:00'));
    await page.reload();
    await page.getByRole('button', { name: 'Tuin', exact: true }).click();
    await page.waitForTimeout(300);
    // Jaargetij: herfst en winter hebben een eigen tuin
    await page.getByRole('button', { name: 'Menu en account' }).click();
    await page.getByRole('button', { name: /Jaargetij bekijken/ }).click();
    await page.getByRole('button', { name: /Jaargetij bekijken/ }).click();
    await page.getByRole('button', { name: /Jaargetij bekijken/ }).click();
    ok('jaargetij: winter kiezen geeft de wintertuin', await page.locator('#scherm').evaluate((e) => e.dataset.jaar === 'winter' && [].some.call(e.querySelectorAll('.tegel'), (t) => /tuin-winter-nacht/.test(t.src))));
    await page.getByRole('button', { name: /Jaargetij bekijken/ }).click();
    ok('jaargetij: terug naar de kalender (juni = zomer)', await page.locator('#scherm').evaluate((e) => e.dataset.jaar === 'zomer'));
    await page.getByRole('button', { name: 'Sluiten' }).click();
    await page.locator('#boek').click();
    if (await page.locator('.omslag').count()) await page.locator('.omslag').click();
    ok('nacht: het dagboek ligt bij een lampje', await page.locator('#dagboek').evaluate((e) => getComputedStyle(e, '::after').opacity) === '1');
    await foto('9-nacht-dagboek');
    await page.getByRole('button', { name: 'Sluiten' }).click();
    await page.getByRole('button', { name: 'Menu en account' }).click();
    await foto('9-menu');

    ok('geen fouten in de browser', js.length === 0);
    if (js.length) console.log(js.join('\n'));
    await ctx.close();
  }
  await browser.close();
  console.log(fouten ? '\n' + fouten + ' FOUT' : '\nAlles goed');
  process.exit(fouten ? 1 : 0);
})();
