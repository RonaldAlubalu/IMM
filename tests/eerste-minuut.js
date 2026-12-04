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
    const munten = async () => +(await page.locator('#munten span').textContent());
    console.log('\n== ' + naam + ' ==');

    // Eerste start: de melding over hulp
    ok('welkom met hulpmelding', await tekst('geen vervanging van professionele hulp').isVisible());
    await foto('0-welkom');
    await page.getByRole('button', { name: 'Ik begrijp het' }).click();

    // 1. De lucht met voorbeeldwolkjes, zon, muntjes
    ok('1 vier wolkjes met een flard tekst', await page.locator('.flard').count() === 4);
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
    ok('5 eigen wolkje drijft mee', await page.locator('.flard', { hasText: 'Vandaag rook het buiten' }).isVisible());
    ok('5 twee muntjes verdiend', await munten() === 12);
    await foto('5-eigen-wolkje');
    await page.clock.runFor(9000);
    ok('5 bericht: iemand stuurde een regenboog', await tekst('Iemand stuurde je wolkje een regenboog').isVisible());

    // 6. Naar de tuin, het dagboek op het bankje
    await page.getByRole('button', { name: 'Tuin', exact: true }).click();
    await page.waitForTimeout(300);
    ok('6 dagboek ligt op het bankje', await page.locator('#boek').isVisible());
    await foto('6-tuin');
    await page.locator('#boek').click();
    ok('6 dagboek open met levenslijn', await tekst('1 van 3').isVisible());
    await foto('6-dagboek');
    await page.getByRole('button', { name: 'Volgende' }).click();
    await page.getByRole('button', { name: 'Volgende' }).click();
    ok('6 "Waar was je toen?": de WK-finale van 2010', await tekst('De WK-finale tegen Spanje').isVisible() && await tekst('11 juli 2010').isVisible());
    await foto('6-wk-finale');
    await page.getByRole('button', { name: 'Inhoud' }).click();
    ok('6 inhoudspagina met hoofdstukken', await page.getByRole('button', { name: 'Tijdlijn' }).isVisible());
    await foto('6-inhoud');
    await page.getByRole('button', { name: 'Terug' }).click();
    await page.getByRole('button', { name: 'Sluiten' }).click();
    await page.waitForTimeout(300);

    // 7. In de tuin staat een bloem met een bordje; iets een plekje geven en weer opgraven
    ok('7 bloem met bordje', await page.locator('.plant', { hasText: 'Dankbaar moment' }).isVisible());
    await page.locator('#schep').click();
    await page.locator('#schrijfveld').fill('De dag dat ik afscheid nam van mijn werk.');
    await page.getByRole('button', { name: 'Geef het een plekje in de tuin' }).click();
    await foto('7-bordje-kiezen');
    await page.getByRole('dialog').getByRole('button', { name: 'Zwaar moment' }).click();
    ok('7 nieuw sprietje met bordje', await page.locator('.plant', { hasText: 'Zwaar moment' }).count() === 2);
    await foto('7-tuin-met-plekje');
    await page.locator('.plant', { hasText: 'Zwaar moment' }).last().click();
    ok('7 opgraven toont de tekst', await tekst('afscheid nam van mijn werk').isVisible());
    await foto('7-opgegraven');
    await page.getByRole('button', { name: 'Terugleggen' }).click();

    // Bewaren in het dagboek, en alles blijft na herladen
    await page.locator('#deel').click();
    await page.locator('#schrijfveld').fill('Mijn eerste fiets was rood en veel te groot.');
    await page.getByRole('button', { name: 'Bewaren in het dagboek' }).click();
    await page.getByRole('button', { name: 'Ongeveer mijn leeftijd' }).click();
    await page.locator('#mleeftijd').fill('6 jaar');
    await page.locator('#mjaar').fill('1971');
    await page.locator('#mtitel').fill('De rode fiets');
    await foto('8-bewaren');
    await page.getByRole('button', { name: 'Opslaan in het dagboek' }).click();
    ok('dagboek opent op de nieuwe bladzijde', await tekst('De rode fiets').isVisible() && await tekst('rond 1977').isVisible());
    await foto('8-nieuwe-bladzijde');
    await page.reload();
    ok('na herladen geen welkom meer', await page.getByRole('button', { name: 'Ik begrijp het' }).count() === 0);
    await page.getByRole('button', { name: 'Dagboek', exact: true }).click();
    ok('na herladen staat het moment er nog', await tekst('1 van 4').isVisible());
    await page.getByRole('button', { name: 'Sluiten' }).click();

    // Nacht: maan, sterren, uiltje
    await page.clock.setFixedTime(new Date('2026-06-15T23:30:00'));
    await page.reload();
    ok('nacht: de maan en twee sterren', +(await page.locator('#maan').evaluate((e) => getComputedStyle(e).opacity)) === 1 && await page.locator('.ster').count() === 2);
    await foto('9-nacht-lucht');
    await page.getByRole('button', { name: 'Tuin', exact: true }).click();
    await page.waitForTimeout(300);
    await foto('9-nacht-tuin');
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
