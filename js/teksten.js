/* Alle schermteksten en voorbeeldinhoud van de demo, op één plek.
   Vertalen = dit bestand kopiëren en de teksten vervangen.
   {naam} tussen accolades wordt door de app ingevuld. */
window.TEKST = {
  terug: {
    titel: 'Terugblik',
    kort: 'wat er was',
    uitleg: 'Een rustige blik achterom. Alleen jij ziet dit.',
    vandaag: 'Vandaag in jouw leven',
    trap: ['Vandaag, {n} jaar geleden', 'Deze maand, {n} jaar geleden', 'In deze tijd van het jaar, {n} jaar geleden'],
    nietsVandaag: 'Bij deze tijd van het jaar staat er nog niets in je dagboek.',
    periode: 'Wat jij deed',
    per: { maand: 'Deze maand', jaar: 'Dit jaar', alles: 'Alles' },
    rij: {
      wolk: ['gedachte losgelaten', 'gedachten losgelaten'],
      boog: ['regenboog gestuurd', 'regenbogen gestuurd'],
      zon: ['zonnestraal gestuurd', 'zonnestralen gestuurd'],
      paraplu: ['keer geschuild onder de paraplu', 'keer geschuild onder de paraplu'],
      ikook: ['keer "ik ook" gezegd', 'keer "ik ook" gezegd'],
      moment: ['herinnering bewaard', 'herinneringen bewaard'],
      plekje: ['plekje gegeven in de tuin', 'plekjes gegeven in de tuin']
    },
    stil: 'In deze periode is het stil geweest. Dat mag.',
    bewaard: 'Bewaard in deze periode',
    fotos: 'Foto\'s uit je dagboek',
    voet: 'Alleen jij ziet deze getallen. Het is geen score.'
  },
  winkel: {
    titel: 'Winkeltje',
    kort: 'Papier, lijstjes, omslag en stickers',
    uitleg: 'Hier kies je hoe je dagboek eruitziet. Het verandert niets aan wat de app kan. In deze demo kun je alles gratis proberen.',
    gratis: 'gratis', extra: 'extra',
    proefDatum: 'Zomer 1974', proefTitel: 'Een voorbeeld', proefTekst: 'Zo ziet een bladzijde in je dagboek eruit.',
    // [sleutel, naam, kleur van het staaltje, gratis?]
    papier: { naam: 'Kleur van het papier', keuzes: [['creme', 'Crème', '#FFFCF3', true], ['roze', 'Roze', '#FBE9E6'], ['blauw', 'Blauw', '#E6EEF8'], ['groen', 'Groen', '#E8F1E2']] },
    letter: { naam: 'Lettertype van je bladzijden', keuzes: [['rond', 'Rond', '', true], ['klassiek', 'Klassiek', '']] },
    lijst: { naam: 'Lijstje om je foto\'s', keuzes: [['wit', 'Wit randje', '#FFFFFF', true], ['hout', 'Hout', '#B08456'], ['instant', 'Instantfoto', '#FFFFFF'], ['goud', 'Goudkleurig', '#D9BC6C']] },
    omslag: { naam: 'Kleur van de omslag', keuzes: [['rood', 'Rood', '#A8322C', true], ['blauw', 'Blauw', '#2F4A6B'], ['groen', 'Groen', '#3F6B4F'], ['oker', 'Oker', '#A9772B']] },
    randje: { naam: 'Seizoensrandje', keuzes: [['uit', 'Uit', '', true], ['aan', 'Aan', '']] },
    stickers: 'Stickers',
    stickersUitleg: 'Plak ze op een bladzijde met de knop "Sticker plakken".',
    voet: 'Prijzen zijn nog niet bepaald. Muntjes zijn niet te koop en je koopt er hier niets mee. Grote letters en goed contrast zijn altijd gratis.',
    plak: 'Sticker plakken',
    kiesSticker: 'Kies een sticker',
    stickerUitleg: 'Hij komt onderaan de bladzijde. Tik later op een sticker om hem weer weg te halen.',
    stickerWeg: 'Sticker weghalen: {naam}',
    stickerNaam: { robin: 'roodborstje', konijn: 'konijn', vlinder: 'vlinder', uil: 'uil', zon: 'zon', ster: 'ster', boog: 'regenboog', paraplu: 'paraplu', blad: 'blad', bloem: 'bloem', boom: 'boom', gieter: 'gieter' }
  },
  vragen: {
    titel: 'Vragen die iets oproepen',
    tegel: 'Vragen',
    kort: 'om op weg te komen',
    uitleg: 'Kies een vraag en vertel wat er bij je opkomt. Het hoeft niet te kloppen en niet af te zijn.',
    hulp: 'Weet je niet waar je moet beginnen? Kies een vraag',
    groepen: [
      { naam: 'Eerste keren', vragen: [
        ['Wat was je eerste huisdier?', 'Mijn eerste huisdier'],
        ['Hoe was je eerste schooldag op de basisschool?', 'Mijn eerste schooldag'],
        ['Hoe was je eerste dag op de middelbare school?', 'Mijn eerste dag op de middelbare school'],
        ['Wat was je eerste fiets?', 'Mijn eerste fiets'],
        ['Wat was je eerste baantje?', 'Mijn eerste baantje'],
        ['Op wie was je voor het eerst verliefd?', 'Mijn eerste verliefdheid'],
        ['Wat is de eerste vakantie die je je herinnert?', 'Mijn eerste vakantie'],
        ['Wat was het eerste huis waar je zelf woonde?', 'Mijn eerste eigen huis']
      ] },
      { naam: 'Mensen', vragen: [
        ['Waar denk je als eerste aan bij je opa van vaders kant?', 'Mijn opa van vaders kant'],
        ['Waar denk je als eerste aan bij je oma van vaders kant?', 'Mijn oma van vaders kant'],
        ['Waar denk je als eerste aan bij je opa van moeders kant?', 'Mijn opa van moeders kant'],
        ['Waar denk je als eerste aan bij je oma van moeders kant?', 'Mijn oma van moeders kant'],
        ['Wie was je beste vriend of vriendin van vroeger?', 'Mijn beste vriend van vroeger'],
        ['Welke juf of meester vergeet je nooit?', 'De juf of meester die ik nooit vergeet']
      ] },
      { naam: 'Thuis en vroeger', vragen: [
        ['Hoe rook het huis waar je opgroeide?', 'De geur van thuis'],
        ['Wat stond er op zondag op tafel?', 'Zondag aan tafel'],
        ['Welk liedje brengt je meteen terug?', 'Het liedje dat me terugbrengt'],
        ['Wat speelde je het liefst buiten?', 'Buiten spelen'],
        ['Wat mocht je vroeger niet, en deed je toch?', 'Wat ik toch deed']
      ] }
    ]
  },
  proef: {
    tekst: 'Een voorbeeld-herinnering uit de proefstand, om te zien hoe een vol dagboek eruitziet.',
    gedachten: ['Vandaag rook het buiten naar regen op warme stenen.', 'Ik moest ineens aan mama denken bij de bakker.', 'Soms is stil zijn ook een antwoord.', 'Ik wil vaker bellen in plaats van appen.', 'De herfst begint altijd eerder dan ik denk.', 'Wat was het licht mooi vanochtend.', 'Ik ben trots dat ik het toch gezegd heb.', 'Een liedje van vroeger, en alles kwam terug.', 'Vandaag mocht het langzaam.', 'Ik mis de geur van zijn jas.'],
    mensen: [['Bram', 'Mijn buurjongen van vroeger'], ['Corrie', 'Mijn tante'], ['Dirk', 'Collega van het eerste uur'], ['Els', 'Mijn beste vriendin'], ['Frans', 'Mijn oom'], ['Greet', 'Buurvrouw'], ['Henk', 'Mijn vader'], ['Ineke', 'Mijn moeder'], ['Jan', 'Mijn broer'], ['Karin', 'Vriendin van de middelbare school'], ['Leo', 'Trainer bij de voetbal'], ['Marja', 'Mijn schoonzus'], ['Nico', 'Mijn neef'], ['Oma Truus', 'Mijn oma van moeders kant'], ['Piet', 'De melkboer'], ['Ria', 'Juf van groep drie'], ['Sjaak', 'Studievriend'], ['Tineke', 'Mijn nicht'], ['Wim', 'Mijn schoonvader'], ['Yvonne', 'Collega']],
    titels: ['Zomer aan zee', 'De eerste schooldag', 'Verhuizen', 'Op de fiets naar oma', 'Kerst thuis', 'Een nieuw baantje', 'De schoolreis', 'Schaatsen op de sloot', 'Het buurtfeest', 'Kamperen in de regen', 'Mijn verjaardag', 'De bruiloft', 'Een dag in de stad', 'De oude auto', 'Appels plukken', 'Het concert', 'Sneeuw in april', 'De lange wandeling', 'Koninginnedag', 'Samen koken']
  },
  hoofdstuk: { kind: 'Kindertijd', jeugd: 'Jeugd', later: 'Later', jaren: 'De jaren {tien}' },
  lint: { inhoud: 'Hier ligt je leeslint', leg: 'Leg het leeslint hier', hier: 'Het leeslint ligt hier. Tik om het weg te halen.', gelegd: 'Het leeslint ligt hier. Hier gaat je dagboek de volgende keer open.', weg: 'Het leeslint is weggehaald' },
  omslag: { open: 'Dagboek openen', van: 'van {naam}', zonderNaam: 'van mij', tik: 'Tik om te openen', naamVeld: 'Je naam, voor op je dagboek' },
  sjabloon: {
    vraag: 'Hoe ziet de bladzijde eruit?',
    uitleg: 'Bij Automatisch kiest het dagboek zelf wat bij deze herinnering past.',
    namen: { auto: 'Automatisch', verhaal: 'Verhaal', fotogroot: 'Foto groot', plakboek: 'Plakboek', brief: 'Brief', speciaal: 'Speciale dag' },
    van: 'Van {naam}', vanMij: 'Van mij', waarWasJe: 'Waar was je toen?', speciaal: 'Een speciale dag'
  },
  adem: { knop: 'Ademmoment', hint: 'Even rustig ademen met een wolkje. Dit kan ook door op de zon of de maan te tikken.', uitleg: 'Adem mee met het wolkje. Tik om te stoppen.', stop: 'Ademmoment stoppen' },
  maan: { nieuw: 'Nieuwe maan', wasSikkel: 'Wassende maansikkel', eerste: 'Eerste kwartier', wassend: 'Wassende maan', vol: 'Volle maan', afnemend: 'Afnemende maan', laatste: 'Laatste kwartier', afSikkel: 'Afnemende maansikkel' },
  vast: {
    muntjes: 'Muntjes',
    menu: 'Menu en account',
    dagboek: 'Dagboek',
    deel: 'Deel een gedachte: tik om te typen, houd vast om te spreken',
    tuin: 'Tuin',
    lucht: 'Lucht',
    wind: 'Nieuwe wolken voor 1 muntje',
    blaasStorm: 'Blaas de storm weg',
    geefZon: 'Geef wat zon door aan iemand bij wie het stormt',
    tip: 'Tik om te typen · houd vast om te spreken',
    zon: 'De zon',
    maan: 'De maan',
    sluiten: 'Sluiten',
    terug: 'Terug',
    annuleren: 'Annuleren',
    opslaan: 'Opslaan',
    aan: 'Aan',
    uit: 'Uit'
  },
  wolk: {
    anoniem: ' · anoniem',
    vannacht: 'Vannacht',
    verAria: 'Een gedachte van ver weg',
    verMeta: 'Van ver weg · vertaald uit {taal}',
    sterMeta: 'Een ster · raakte vandaag veel mensen',
    luchtAria: 'Een wolkje van de lucht zelf',
    post: { haiku: 'Een haiku', gedicht: 'Een gedichtje', woord: 'Een groet' },
    vraag: 'Een vraag',
    postMeta: 'Van de lucht zelf · {soort}',
    vraagMeta: 'Van de lucht zelf · een vraag',
    haikuKnop: 'Bewaar in mijn dagboek',
    vraagKnop: 'Vertel het in mijn dagboek',
    haikuBewaard: 'Bewaard bij je gedachten',
    postWanneer: '{soort} uit de lucht',
    leesVoor: 'Lees voor',
    leesNiet: 'Voorlezen lukt niet in deze browser',
    gafMuntje: 'Je gaf 1 muntje',
    muntjesOp: 'Je muntjes zijn op. Deel zelf een gedachte en je krijgt er weer twee.',
    muntjesOpMeta: 'Muntjes verdien je door te delen',
    geenMuntjeWind: 'Je muntjes zijn op. Deel een gedachte en je krijgt er weer twee.',
    nieuweDag: 'Een nieuwe dag. Je kreeg 3 muntjes.',
    jouwWolkje: 'Dit is jouw wolkje',
    vanJou: 'Van jou',
    jouwMeta: 'Zojuist · van jou · lost vanzelf op',
    tuinMeta: 'Zojuist · van jou · uit je tuin · lost vanzelf op',
    verstuurd: '{gebaar}, verstuurd zonder naam',
    teruggenomen: '{gebaar} teruggenomen',
    wegblazen: 'Wegblazen',
    melden: 'Melden',
    meldVraag: 'Waarom meld je dit wolkje?',
    meldRedenen: ['Kwetsend of haatdragend', 'Bedreigend', 'Reclame of spam', 'Iets anders'],
    gemeld: 'Dank je, we kijken ernaar. Het wolkje is uit jouw lucht.',
    kreegBoog: 'Iemand stuurde je wolkje een regenboog',
    opgelost: 'Je wolkje is opgelost. Een paar mensen werden er warm van.',
    opgelostTuin: 'Je wolkje is opgelost. Het is losgelaten.',
    weggedreven: 'Je wolkje is weggedreven.',
    gebaren: [
      { soort: 'boog', naam: 'Regenboog', uitleg: 'Wat mooi' },
      { soort: 'zon', naam: 'Zonnestraal', uitleg: 'Wat warmte' },
      { soort: 'paraplu', naam: 'Paraplu', uitleg: 'Ik schuil mee' },
      { soort: 'ikook', naam: 'Ik ook', uitleg: 'Je bent niet alleen' }
    ]
  },
  schrijf: {
    titel: 'Waar denk je aan?',
    titelPlekje: 'Waar wil je een plekje aan geven?',
    titelDagboek: 'Wat wil je bewaren?',
    spreken: 'Spreken in plaats van typen',
    opname: 'Opname loopt · je woorden verschijnen hieronder',
    spreektNiet: 'Inspreken lukt niet in deze browser. Typen kan altijd.',
    plek: 'Typ hier je gedachte of herinnering…',
    watDoen: 'Wat wil je ermee doen?',
    eerstIets: 'Typ of vertel eerst iets.',
    naarDagboek: 'Bewaren in het dagboek',
    naarWolk: 'Loslaten als wolk',
    ookBewaren: 'Bewaar de gedachte ook in mijn dagboek',
    naarTuin: 'Geef het een plekje in de tuin',
    wegflitsen: 'Laat het wegflitsen',
    wegflitsenUitleg: 'Niet gedeeld, niet bewaard'
  },
  weer: {
    kop: 'Het weer bij mij vandaag',
    keuzes: [
      { soort: 'gewoon', naam: 'Gewoon', uitleg: 'Een dag als alle andere' },
      { soort: 'storm', naam: 'Storm', uitleg: 'Het mag even razen' },
      { soort: 'zon', naam: 'Zon', uitleg: 'Een stralende dag' },
      { soort: 'windstil', naam: 'Windstil', uitleg: 'Even niets' }
    ],
    stormStart: 'Het stormt bij jou. Alles mag er zijn.',
    kreegZon: 'Iemand stuurde je wat zon',
    trektVoorbij: 'De storm trekt voorbij',
    weggeblazen: 'Je blies de storm weg',
    blaasZacht: 'Blaas zacht in de microfoon…',
    nogEens: 'Tik nog eens om de storm weg te blazen',
    zonStart: 'Vandaag schijnt de zon bij jou',
    zonDoor: 'Je zon is doorgegeven aan iemand bij wie het stormt',
    windstilStart: 'Windstil. Ook dat mag er zijn.',
    klaartOp: 'De lucht klaart op',
    weg: 'Weg. Niet gedeeld, niet bewaard.'
  },
  bewaar: {
    titel: 'Wanneer was dit?',
    weetDag: 'Ik weet de dag',
    leeftijd: 'Ongeveer mijn leeftijd',
    datum: 'Datum',
    speciaal: 'Dit is een speciale dag voor mij',
    hoeOud: 'Hoe oud was je ongeveer?',
    hoeOudPlek: 'Bijvoorbeeld: 2 of 3 jaar',
    geboren: 'In welk jaar ben je geboren?',
    geborenPlek: 'Bijvoorbeeld: 1971',
    naam: 'Een titel, als je wilt',
    naamPlek: 'Bijvoorbeeld: De fanfare',
    waar: 'Waar was dit? Als je wilt',
    waarPlek: 'Bijvoorbeeld: Moezeldreef, Utrecht',
    wie: 'Wie hoort hierbij? Als je wilt',
    foto: 'Foto toevoegen',
    nogFoto: 'Nog een foto',
    fotoAlt: 'Gekozen foto {n}',
    fotoWeg: 'Foto {n} weghalen',
    fotoMax: 'Er kunnen drie foto\'s bij een herinnering. Zo bewaar je alleen de bijzondere.',
    watOpFoto: 'Wat zie je op de foto?',
    watOpFotos: 'Wat zie je op de foto\'s?',
    watOpFotoPlek: 'Bijvoorbeeld: oma in de tuin, zomer 1974',
    knop: 'Opslaan in het dagboek',
    nieuweTitel: 'Nieuwe herinnering',
    specialeTitel: 'Een speciale dag',
    jong: 'jong',
    vol: 'Het geheugen van deze demo is vol. Het moment is bewaard zonder foto.'
  },
  zicht: {
    vraag: 'Wie mag dit zien?',
    kort: { ik: 'Alleen ik', vrienden: 'Vrienden' },
    uitleg: {
      ik: 'Niemand anders ziet dit, ook niet wie je dagboek mag lezen.',
      vrienden: 'Mensen die je zelf hebt uitgenodigd, kunnen dit lezen.'
    },
    label: { ik: 'Alleen ik', vrienden: 'Zichtbaar voor mijn vrienden' },
    labelSlot: 'Alleen ik · afgeschermd met pincode',
    labelGedeeld: 'Gedeeld door {naam} · voorbeeld',
    afschermen: 'Extra afschermen met mijn pincode'
  },
  slot: {
    titel: 'Afgeschermd moment',
    kop: 'Deze bladzijde is afgeschermd',
    uitleg: 'Alleen jij kunt haar openen, met je pincode.',
    open: 'Openen met pincode',
    kies: 'Kies een pincode van 4 cijfers',
    voer: 'Voer je pincode in',
    demo: 'In deze demo is de pincode 1234, tenzij je hem in het menu hebt gewijzigd.',
    nieuw: 'Kies een nieuwe pincode van 4 cijfers.',
    fout: 'Dat klopt niet. Probeer het nog eens.',
    ingevoerd: '{n} van 4 cijfers ingevoerd',
    cijfer: 'Cijfer {n}',
    wissen: 'Wissen',
    menu: 'Pincode',
    menuUitleg: 'Voor afgeschermde bladzijden',
    ingesteld: 'Ingesteld',
    nietIngesteld: 'Niet ingesteld',
    gewijzigd: 'Je pincode is gewijzigd',
    vergeten: 'Pincode vergeten?',
    vergetenTitel: 'Pincode vergeten',
    vergetenUitleg: 'We sturen een code naar je e-mailadres. Daarmee kies je een nieuwe pincode. Je bladzijden blijven bewaard.',
    vergetenStuur: 'Stuur mij een code',
    vergetenDemo: 'In deze demo wordt er geen e-mail verstuurd. Je kunt meteen een nieuwe pincode kiezen.',
    vergetenKies: 'Nieuwe pincode kiezen'
  },
  delen: {
    knop: 'Deel met…',
    titel: 'Deel met…',
    uitleg: 'Kies iemand. Die kan accepteren of niet, en er daarna een eigen stuk en één foto aan toevoegen. Jouw woorden kan niemand wijzigen.',
    eenFoto: 'Eén foto erbij',
    jouwFoto: 'Jouw foto bij deze herinnering',
    fotoVan: 'Foto van {naam} bij deze herinnering',
    fotoWeg: 'Foto weghalen',
    demo: 'In deze demo accepteert de ander na een paar tellen vanzelf, met een voorbeeldaanvulling.',
    wacht: 'Gedeeld met {naam} · nog niet geaccepteerd',
    aanvulling: 'Gedeelde herinnering · aanvulling van {naam}',
    voorbeeld: 'Zo herinner ik het me ook. Alleen regende het volgens mij die dag, en jij had je rode laarzen aan.',
    stoppen: 'Niet meer delen',
    wil: '{naam} wil deze herinnering met je delen.',
    accepteren: 'Accepteren',
    nietNu: 'Niet nu',
    hoeJij: 'Hoe herinner jij het je? Als je wilt',
    toevoegen: 'Mijn deel toevoegen',
    jouwDeel: 'Jouw deel',
    verwijder: 'Mijn deel verwijderen',
    blijft: 'Het deel van {naam} blijft staan. Dat kan alleen zij weghalen.'
  },
  bordje: {
    titel: 'Wil je er een bordje bij zetten?',
    uitleg: 'Een bordje zegt alleen wat voor moment het was. Wat eronder ligt, kun alleen jij lezen.',
    keuzes: ['Blij moment', 'Verdrietig moment', 'Zwaar moment', 'Dankbaar moment', 'Boos moment'],
    geen: 'Geen bordje'
  },
  tuin: {
    dagboekOpen: 'Dagboek openen',
    schep: 'Geef iets een plekje',
    thee: '{naam} heeft iets met je gedeeld. Open het in je dagboek',
    plant: 'Een plekje in je tuin',
    opgegraven: 'Een plekje in je tuin',
    alleenJij: 'Alleen jij kunt dit lezen.',
    water: 'Water geven',
    waterUitleg: 'Met aandacht groeit het',
    waterGegeven: 'Je gaf het water',
    gegroeid: { sprietje: 'Er komt een spruitje op', bloem: 'Het is gegroeid tot een bloem', struik: 'Het is gegroeid tot een struikje', boom: 'Het is gegroeid tot een boom' },
    loslaten: 'Loslaten als wolk',
    loslatenUitleg: 'Anoniem, en het lost vanzelf op',
    loslatenZeker: 'Weet je het zeker? Als wolk lost het vanzelf op, en daarna is het echt weg. Het plantje verdwijnt uit je tuin.',
    loslatenJa: 'Ja, loslaten',
    loslatenNee: 'Nee, bewaren',
    naarDagboek: 'Terug naar mijn dagboek',
    losgelaten: 'Uit je tuin gehaald en losgelaten als wolk',
    uitDeTuin: 'Uit de tuin',
    robin: 'Roodborstje',
    konijn: 'Konijntje',
    vlinder: 'Vlinder',
    uil: 'Uiltje'
  },
  dagboek: {
    titel: 'Dagboek',
    teller: '{nu} van {alle}',
    inhoud: 'Inhoud',
    leeg: 'Je dagboek is nog leeg. Tik onderaan op het plusje om je eerste herinnering te bewaren.',
    meer: 'Meer…',
    vorige: 'Vorige',
    volgende: 'Volgende',
    nieuw: 'Nieuw moment toevoegen',
    ikWas: 'Ik was ongeveer {leeftijd}',
    rond: ' · rond {jaar}',
    rondJaar: 'Rond {jaar}',
    ongeveer: 'Ongeveer {leeftijd}',
    waarWasJe: ' · Waar was je toen?',
    speciaal: ' · speciale dag',
    fotoAlt: 'Foto bij deze herinnering',
    met: 'Met',
    plekje: 'Geef het een plekje',
    wijzigen: 'Wijzigen',
    terughalen: 'Verwijderd moment terughalen',
    waarWasJij: 'Waar was jij toen?',
    vertel: 'Vertel waar je was',
    wijzigTitel: 'Moment wijzigen',
    veldTitel: 'Titel',
    veldWaar: 'Waar was dit?',
    veldTekst: 'Je herinnering',
    zonderTitel: 'Zonder titel',
    verwijderen: 'Verwijderen',
    zeker: 'Weet je zeker dat je dit moment wilt verwijderen? Je kunt het nog 30 dagen terughalen.',
    ja: 'Ja, verwijderen',
    nee: 'Nee, bewaren'
  },
  inhoud: {
    herinneringen: 'Herinneringen',
    gedachten: 'Gedachten',
    mensen: 'Mensen',
    tijdlijn: 'Tijdlijn',
    alle: 'Alle herinneringen',
    zoek: 'Zoek op een woord, naam of jaar',
    zoekGedachten: 'Zoek op een woord of maand',
    eerder: 'Eerder',
    zoekNiets: 'Niets gevonden. Probeer een ander woord.',
    afdrukken: 'Afdrukken of boek maken',
    tijdlijnUitleg: 'Jouw leven, van vroeger naar nu.',
    gedachtenUitleg: 'Je eigen gedachten die je wilde bewaren. Alleen voor jou.',
    geenGedachten: 'Nog geen. Als je een gedachte loslaat als wolk, kun je aanvinken dat je hem ook hier wilt bewaren.',
    jeGedachte: 'Je gedachte',
    vandaag: 'Vandaag'
  },
  mensen: {
    zoek: 'Zoek op naam of wie het is',
    uitleg: 'De mensen in je herinneringen, elk met een eigen bladzijde.',
    toevoegen: 'Persoon toevoegen',
    nieuw: 'Nieuwe persoon',
    wijzig: 'Persoon wijzigen',
    hoeNoem: 'Hoe noem je deze persoon?',
    hoeNoemPlek: 'Bijvoorbeeld: Opa',
    wieVoorJou: 'Wie is dit voor jou?',
    wieVoorJouPlek: 'Bijvoorbeeld: mijn oma',
    verhaal: 'Wat wil je over deze persoon vertellen?',
    zonderNaam: 'Zonder naam',
    fotoAlt: 'Foto van deze persoon',
    foto: 'Foto toevoegen',
    andereFoto: 'Andere foto kiezen',
    wijzigKnop: 'Naam of verhaal wijzigen',
    herinneringenMet: 'Herinneringen met {naam}',
    geen: 'Nog geen. Kies deze persoon bij "Wie hoort hierbij?" als je een moment bewaart.'
  },
  afdruk: {
    titel: 'Afdrukken',
    uitleg: 'Kies wat er in je boek komt.',
    herinneringen: 'Herinneringen, met foto\'s',
    mensen: 'Mensen',
    gedachten: 'Gedachten',
    slot: 'Ook wat een slotje heeft',
    pdf: 'Zelf afdrukken als pdf',
    pdfUitleg: 'Gratis · eenvoudige kwaliteit, standaard lettertype en lijstjes',
    boek: 'Bestel een gedrukt boek',
    boekUitleg: 'Hoge kwaliteit, in je eigen stijl',
    pdfDemo: 'In de echte app krijg je nu een pdf om zelf af te drukken. In deze demo gebeurt er nog niets.',
    boekDemo: 'In de echte app kies je nu een omslag en bestel je het boek. In deze demo gebeurt er nog niets.'
  },
  menu: {
    titel: 'Menu',
    account: 'Jouw account',
    accountUitleg: 'Inloggen gaat met je e-mailadres en een code, zonder wachtwoord. Je blijft 30 dagen ingelogd. In deze demo hoeft dat niet.',
    geboortejaar: 'Geboortejaar',
    geboortejaarUitleg: 'Zo weet het dagboek waar een herinnering op je levenslijn hoort.',
    instellingen: 'Instellingen',
    groot: 'Grote letters',
    geluid: 'Geluid',
    geluidUitleg: 'Zachte wind, en krekels in de nacht',
    knopje: 'Wolkenknopje',
    links: 'Links',
    rechts: 'Rechts',
    openOp: 'De app opent op',
    demo: 'Voor de demo',
    nacht: 'Dag of nacht bekijken',
    nachtUitleg: 'In de app volgt dit de klok',
    nachtKeuzes: { klok: 'Volgt de klok', dag: 'Dag', nacht: 'Nacht' },
    proef: 'Proefstand: vol dagboek',
    proefUitleg: 'Honderd voorbeeld-herinneringen, om te testen. Wordt niet bewaard.',
    proefAan: 'Aan',
    proefUit: 'Uit',
    jaar: 'Jaargetij bekijken',
    jaarUitleg: 'In de app volgt dit de kalender',
    jaarKeuzes: { kalender: 'Volgt de kalender', zomer: 'Zomer', herfst: 'Herfst', winter: 'Winter' },
    diertje: 'Diertje bij het bankje',
    diertjeUitleg: 'Tik om het volgende te zien',
    opnieuw: 'Demo opnieuw beginnen',
    opnieuwUitleg: 'Wist alles wat je in deze demo hebt ingevuld',
    opnieuwVraag: 'Alles wat je hebt ingevuld wordt gewist. Weet je het zeker?',
    opnieuwJa: 'Ja, opnieuw beginnen',
    opnieuwNee: 'Nee, bewaren',
    over: 'Over de app',
    hulp: 'Hulp nodig?',
    hulplijnen: 'Hulplijnen',
    gegevens: 'Wat gebeurt er met je gegevens?',
    privacy: 'Privacy'
  },
  hulp: {
    titel: 'Hulp nodig?',
    intro: 'Deze app is een plek om te delen en te bewaren. Het is geen vervanging van professionele hulp. Gaat het niet goed met je, zoek dan altijd hulp bij een mens.',
    lijnen: [
      { kop: 'Direct gevaar', tekst: 'Bel het alarmnummer.', bel: [['Bel 112', '112']] },
      { kop: '113 Zelfmoordpreventie', tekst: 'Dag en nacht, anoniem. Chatten kan via 113.nl.', bel: [['Bel 113', '113'], ['Bel gratis 0800-0113', '08000113']] },
      { kop: 'De Luisterlijn', tekst: 'Dag en nacht een luisterend oor, voor als je je verhaal kwijt wilt.', bel: [['Bel 088 0767 000', '0880767000']] },
      { kop: 'Je huisarts', tekst: 'Voor alles wat langer speelt. Buiten kantoortijd is er de huisartsenpost.', bel: [] }
    ],
    voet: 'Dit zijn Nederlandse nummers. In andere landen toont de app de hulplijnen van dat land.'
  },
  privacy: {
    titel: 'Jouw gegevens',
    intro: 'In het kort. De volledige privacyverklaring volgt in de echte app. In deze demo blijft alles wat je invult in je eigen browser.',
    blokken: [
      ['Je dagboek en je tuin zijn van jou', 'Niemand leest mee, tenzij je zelf iemand uitnodigt. Wat een slotje heeft, blijft ook dan dicht.'],
      ['Wolkjes zijn anoniem en tijdelijk', 'Er staat geen naam bij. Als een wolkje oplost, is het ook bij ons weg.'],
      ['Geen reclame, geen verkoop', 'We verkopen je gegevens niet en tonen geen advertenties. Inloggen gaat alleen met je e-mailadres.'],
      ['Jij houdt de regie', 'Je kunt alles inzien, downloaden en voorgoed verwijderen.']
    ]
  },
  welkom: {
    titel: 'Welkom',
    een: 'Een rustige plek voor je herinneringen en gedachten.',
    twee: 'Deze app is geen vervanging van professionele hulp. Gaat het niet goed met je, zoek dan altijd hulp bij je huisarts of een hulplijn.',
    begrepen: 'Ik begrijp het',
    hulplijnen: 'Bekijk de hulplijnen',
    gegevens: 'Wat gebeurt er met mijn gegevens?'
  }
};

/* Voorbeeldinhoud, geschreven door de makers. Geen gedachten van echte gebruikers. */
window.VOORBEELD = {
  /* Per wolkje: vorm, links, boven, breedte, spiegelen (1 of -1), wanneer, tekst */
  dekken: [
    [
      ['cum1', 10, 140, 236, 1, 'Vanochtend', 'Mijn dochter fietste vandaag voor het eerst zonder zijwieltjes.'],
      ['small1', 220, 272, 156, 1, 'Een uur geleden', 'Waarom ruikt regen op warm asfalt zo lekker?'],
      ['rain2', 20, 368, 204, 1, 'Vanmiddag · regenwolkje', 'Ik mis mijn vader vandaag meer dan anders.'],
      ['long2', 138, 508, 240, 1, 'Zojuist', 'Ineens dacht ik aan de keuken van mijn oma.']
    ],
    [
      ['long1', 16, 158, 250, 1, 'Vanochtend', 'De buurvrouw bracht zomaar soep. Ik ben er de hele dag blij van.'],
      ['w2', 172, 258, 200, 1, 'Een uur geleden', 'Ik heb vandaag niets gedaan en het was precies genoeg.'],
      ['cum2', 14, 372, 168, 1, 'Vanmiddag', 'De geur van zonnebrand, en ik ben weer acht op de camping.'],
      ['regen', 116, 478, 236, -1, 'Zojuist · regenwolkje', 'Iedereen lijkt te weten wat hij wil. Ik nog steeds niet.']
    ],
    [
      ['tower', 14, 128, 150, 1, 'Vanochtend', 'Na drie jaar eindelijk weer gezongen in een koor.'],
      ['w1', 150, 290, 215, -1, 'Een uur geleden', 'Zou mijn kat weten dat het maandag is?'],
      ['regen', 14, 408, 180, 1, 'Vanavond · regenwolkje', 'Het huis is zo stil sinds de kinderen de deur uit zijn.'],
      ['cum3', 196, 470, 176, 1, 'Zojuist', 'Dat liedje op de radio. Meteen terug op de achterbank van onze oude auto.']
    ]
  ],
  /* 's Nachts drijft er per wolkendek één nachtgedachte mee */
  nacht: [
    'Ik kan niet slapen, mijn hoofd zit vol.',
    'Drie uur \'s nachts en ik bedenk antwoorden op een gesprek van vorige week.',
    'Morgen is het gesprek. Ik wou dat het al voorbij was.'
  ],
  ver: [
    [['small1', 'Mijn grootmoeder leerde me rijst wassen. Vandaag deed ik het voor het eerst alleen.', 'het Japans'], ['small2', 'De zee was vanochtend zo stil dat ik mijn eigen adem hoorde.', 'het Portugees'], ['long1', 'Mijn broer is vader geworden. Ik huil al de hele dag van geluk.', 'het Spaans']],
    [['long1', 'Het regende op de markt en iedereen deelde zijn afdak met vreemden.', 'het Hindi'], ['small1', 'Ik heb vandaag mijn oude leraar bedankt. Hij wist nog wie ik was.', 'het Turks'], ['small2', 'Eerste sneeuw. Mijn hond begreep er niets van.', 'het Fins']],
    [['small2', 'Ik mis de geur van het brood van mijn moeder.', 'het Arabisch'], ['long1', 'Vandaag voor het eerst alleen naar het café gegaan. Het was fijn.', 'het Koreaans'], ['small1', 'Mijn dochter vroeg of de maan ons volgt.', 'het Italiaans']]
  ],
  sterren: [
    { id: 's1', left: 196, top: 238, tekst: 'Mijn zoon belde zomaar, alleen om te vragen hoe het ging.' },
    { id: 's2', left: 110, top: 410, tekst: 'Vandaag zou mama jarig zijn geweest.' }
  ],
  /* Bij storm drijven er een paar regen- en donderwolkjes van anderen voorbij, als herkenning */
  storm: [
    ['storm2', 20, 150, 230, 1, 'Net · donderwolkje', 'Ik ben zo boos dat niemand vroeg hoe het met mij ging.'],
    ['rain2', 170, 300, 200, -1, 'Vanavond · regenwolkje', 'Het huis is zo stil sinds de kinderen de deur uit zijn.'],
    ['regen', 24, 440, 220, 1, 'Vanmiddag · regenwolkje', 'Ik mis mijn vader vandaag meer dan anders.']
  ],
  /* Wolkjes van de lucht zelf: elke dag en bij elk nieuw wolkendek een andere. Soort: haiku, gedicht of woord */
  luchtpost: [
    ['haiku', 'Wasgoed aan de lijn\nde wind probeert elk hemd aan\nen laat ze weer los'],
    ['woord', 'Fijn dat je er bent. Kijk gerust even rond; je hoeft hier niets.'],
    ['gedicht', 'Niet alles hoeft vandaag.\nDe lucht doet het ook\nwolk voor wolk.'],
    ['haiku', 'Oude jas, de zak\nkastanje van vorig jaar\nnog even glanzend'],
    ['woord', 'Je hoeft het niet mooi te zeggen. Zeg het zoals het is; dat is genoeg.'],
    ['gedicht', 'Een dag mag klein zijn.\nEen kop thee, een raam,\niemand aan wie je denkt.'],
    ['haiku', 'Lege koffiekop\nde ochtend is al verder\njij mag nog even'],
    ['woord', 'Misschien denkt iemand vandaag met warmte aan jou, zonder dat je het weet.'],
    ['gedicht', 'Wat je mist\nis er ooit geweest.\nDat neemt niemand je af.'],
    ['haiku', 'Regen was beloofd\ntoch hangt daar een streepje blauw\niemand keek omhoog']
  ],
  stormpost: [
    ['haiku', 'Regen op het raam\nde thee wordt langzaam kouder\nniemand heeft haast nu'],
    ['gedicht', 'Ook deze bui\ntrekt verder.\nBlijf maar even binnen.'],
    ['woord', 'Het mag vandaag zwaar zijn. Je hoeft er niets van te maken.']
  ],
  vraag: 'Welke geur brengt je terug naar vroeger?',
  planten: [
    { id: 'p1', soort: 'sprietje', left: 14, top: 596, w: 54, bordje: 'Zwaar moment', tekst: 'De ruzie met mijn broer, die we nooit hebben uitgepraat.' },
    { id: 'p2', soort: 'bloem', left: 136, top: 536, w: 62, bordje: 'Dankbaar moment', tekst: 'Het jaar dat alles tegenzat, en wat het me toch gebracht heeft.' },
    { id: 'p3', soort: 'boom', left: 262, top: 470, w: 108, bordje: 'Verdrietig moment', tekst: 'Het afscheid van ons oude huis.' }
  ],
  momenten: [
    { id: 'e1', leeftijd: '2 of 3 jaar', plek: 'Moezeldreef, Utrecht', titel: 'Mijn allereerste herinnering', tekst: 'Ik keek uit het raam van het appartement in Utrecht en zag beneden voor het eerst een fanfare over straat lopen.' },
    { id: 'e4', datum: '1989-08-05', etiket: 'Zomer 1989 · gedeeld door Anna', inkomend: 'Anna', titel: 'De tent in de regen', tekst: 'We zetten met zijn allen de tent op in de stromende regen. Papa bleef maar zeggen dat het zo droog werd.' },
    { id: 'e2', datum: '1997-01-04', toen: true, slot: true, titel: 'De Elfstedentocht', tekst: 'Met het hele gezin onder een deken voor de televisie, vanaf vijf uur in de ochtend.', wie: ['p1'] },
    { id: 'e3', datum: '2010-07-11', toen: true, titel: 'De WK-finale tegen Spanje', tekst: '', steun: 'Nederland tegen Spanje in Johannesburg: 0–1, na verlenging. Heel Nederland kleurde die dag oranje.' }
  ],
  gedachten: [
    { id: 't1', tekst: 'Ik wil vaker gewoon even naar buiten kijken.', wanneer: 'Vorige week' }
  ],
  mensen: [
    { id: 'p2', naam: 'Anna', wie: 'Mijn zus · voorbeeldpersoon', verhaal: 'Een voorbeeldpersoon in deze demo, om het delen te laten zien.', foto: '' },
    { id: 'p1', naam: 'Opa', wie: 'Mijn opa, kapper in Rotterdam', verhaal: 'Opa was kapper. Hij had ooit een kapperszaak in Rotterdam, De Onderduiker.\n\nHij knipte ook Bep van Klaveren, de bokser.', foto: '' }
  ],
  spreekVoorbeeld: 'Ineens dacht ik aan de zomers bij opa en oma.'
};
