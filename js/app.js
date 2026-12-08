/* In My Memory – demo.
   Opbouw: één "wereld" (luchttegel boven, tuintegel onder) die omhoog en omlaag schuift,
   vaste knoppen daarboven, en lagen (wolkje open, schrijfvel, dagboek, menu) daar weer boven.
   P = wat bewaard blijft in de browser. S = de stand van het scherm op dit moment. */
(function () {
  'use strict';
  var T = window.TEKST, V = window.VOORBEELD, G = window.GELUID;
  var A = 'assets/';
  var DUN = 40000; // de laatste veertig tellen wordt het langzaam dunner
  var LEVEN = 150000; // een eigen wolkje lost na tweeënhalve minuut op

  /* ---------- Hulpjes ---------- */
  function vul(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); }
  function h(tag, a) {
    var e = document.createElement(tag), k, v;
    for (k in a || {}) {
      v = a[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'style') e.style.cssText = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else if (k in e && k !== 'list') e[k] = v;
      else e.setAttribute(k, v);
    }
    var kids = Array.prototype.slice.call(arguments, 2);
    (function voeg(lijst) {
      lijst.forEach(function (c) {
        if (c == null || c === false) return;
        if (Array.isArray(c)) voeg(c);
        else e.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
      });
    })(kids);
    return e;
  }
  var IC = {
    vink: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    mens: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    wind: '<path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h6"/>',
    boek: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M9 4v16"/>',
    pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
    pijl: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    luid: '<path d="M4 10v4h4l5 4V6l-5 4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    plek: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    kiem: '<path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 15c0-3-2-5-6-5 0 3 2 5 6 5z"/>',
    links: '<path d="M15 5l-7 7 7 7"/>',
    rechts: '<path d="M9 5l7 7-7 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    print: '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>',
    slot: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    foto: '<rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/>'
  };
  function ic(naam, maat, dikte) {
    var d = document.createElement('div');
    d.innerHTML = '<svg aria-hidden="true" width="' + maat + '" height="' + maat + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (dikte || 2) + '" stroke-linecap="round" stroke-linejoin="round">' + IC[naam] + '</svg>';
    return d.firstChild;
  }
  function vandaag() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function datumTekst(iso) {
    try { return new Date(iso + 'T12:00:00').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return iso; }
  }

  /* ---------- Wat bewaard blijft (in de browser) ---------- */
  var SLEUTEL = 'imm-demo-1';
  var P = { daden: [], stijl: { lijst: 'wit', letter: 'rond', papier: 'creme', omslag: 'rood', randje: 'uit' }, stickers: {}, naam: '', lint: '', munten: 12, welkom: true, groot: false, geluid: false, links: false, openOp: 'lucht', geboorte: '', profiel: '', wind: 'wereld', wolkVan: 'land', momenten: [], wijzig: {}, weg: {}, laatstWeg: '', begraven: {}, planten: [], plantWeg: {}, gedachten: null, mensen: null, wolken: [], dag: '', volg: 1, pin: '1234', delen: {}, inkomend: { staat: 'vraag', mijn: '' }, versie: 2 };
  try { var oud = JSON.parse(localStorage.getItem(SLEUTEL) || '{}'); for (var k in oud) P[k] = oud[k]; } catch (e) {}
  if (!P.gedachten) P.gedachten = V.gedachten.slice();
  if (!P.mensen) P.mensen = V.mensen.slice();
  else if (!((oud || {}).versie >= 2) && !P.mensen.some(function (p) { return p.id === 'p2'; })) P.mensen.unshift(V.mensen[0]); // Anna hoort er sinds het delen bij
  P.momenten.forEach(function (m) { if (m.zicht === 'openbaar') m.zicht = 'ik'; }); Object.keys(P.wijzig).forEach(function (k) { if (P.wijzig[k].zicht === 'openbaar') P.wijzig[k].zicht = 'ik'; }); // openbaar bestaat niet meer in het dagboek
  if ((oud || {}).versie === 2 && oud.stijl) P.stijl.randje = 'uit'; // het seizoensrandje staat sinds 5 december 2026 standaard uit
  P.versie = 3;
  function bewaar() { try { localStorage.setItem(SLEUTEL, JSON.stringify(P)); return true; } catch (e) { return false; } }
  function nieuwId(letter) { return letter + (P.volg++); }
  /* Wat je zelf deed, voor de terugblik. Alleen op dit toestel, alleen voor jou. */
  function daad(soort, id) { P.daden.push({ t: Date.now(), soort: soort, id: id || '' }); if (P.daden.length > 600) P.daden.shift(); }
  function daadWeg(id) { P.daden = P.daden.filter(function (d) { return !(d.id === id && d.gebaar); }); }

  /* ---------- De stand van het scherm ---------- */
  var S = {
    view: P.openOp === 'tuin' ? 'tuin' : 'lucht', nacht: 'klok', isNacht: false, weer: 'gewoon', losZeker: false,
    deck: 0, vlaag: false, terug: null, open: null, gezegd: '', melden: false, weg: {}, betaald: {}, gebaar: {},
    stap: '', spreekt: false, fout: '', f: null, wacht: null,
    opgegraven: null, dagboek: false, blz: 0, naar: '', sla: '', sprong: '', persoon: '', pf: null, gedachteBewerk: '', gedachteTekst: '', afdruk: { h: true, m: true, g: false, s: false }, afdrukBericht: '',
    bewerk: '', bf: null, zeker: false, ontgrendeld: false, pad: '', padIn: '', padMelding: '', padVoor: null, deelId: '', inDeel: '', menu: false, info: '', opnieuw: false, tip: true,
    gast: ['robin', 'konijn', 'vlinder'][Math.floor(Math.random() * 3)], uilSlaapt: false, klap: {}
  };
  var L = { H: 844, g: 0 };
  var el = {}, wolkEl = {}, klokken = {}, herken = null;

  function leegFormulier(alleen) {
    return { tekst: '', alleen: alleen || '', ook: false, wanneer: 'dag', datum: vandaag(), jaar: '', leeftijd: '', speciaal: false, titel: '', plek: '', wie: {}, fotos: [], bijschrift: '', zicht: 'ik', slot: false };
  }

  /* ---------- Maat en plaats ---------- */
  function sy(y) { return Math.round(70 + (y - 70) * (L.H - 314) / 530); }
  function maat() {
    var vw = window.innerWidth, vh = window.innerHeight, schaal, kader = vw >= 600 && vh >= 500;
    if (kader) { L.H = 844; schaal = Math.min(1, (vh - 32) / 844); }
    else { schaal = Math.min(vw / 390, vh / 700); L.H = Math.min(844, Math.round(vh / schaal)); }
    L.g = Math.min(844 - L.H, 110);
    el.scherm.className = (kader ? 'kader' : '') + (P.groot ? ' groot' : '') + (S.isNacht ? ' nacht' : '');
    el.scherm.style.height = L.H + 'px';
    el.scherm.style.transform = 'scale(' + schaal + ')';
    el.scherm.style.left = Math.round((vw - 390 * schaal) / 2) + 'px';
    el.scherm.style.top = Math.round((vh - L.H * schaal) / 2) + 'px';
    el.lucht.style.top = (844 - L.H) + 'px';
    el.lucht.style.height = L.H + 'px';
    plaatsWereld();
    zetY();
  }
  function plaatsWereld() {
    el.wereld.style.transform = 'translateY(' + (S.view === 'tuin' ? -(844 + L.g) : L.H - 844) + 'px)';
  }
  function zetY() {
    Array.prototype.forEach.call(el.lucht.querySelectorAll('[data-y]'), function (e) { e.style.top = sy(+e.dataset.y) + 'px'; });
  }

  /* ---------- Dag en nacht, volgens de klok ---------- */
  function nachtWaarde() {
    if (S.nacht === 'dag') return 0;
    if (S.nacht === 'nacht') return 1;
    var d = new Date(), uur = d.getHours() + d.getMinutes() / 60;
    var dagNr = (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5;
    var c = Math.cos(2 * Math.PI * (dagNr + 10) / 365); // +1 midden in de winter, -1 midden in de zomer
    var op = 7 + 1.75 * c, onder = 19.25 - 2.75 * c, half = 0.75; // ongeveer Nederland
    var tussen = function (x) { return Math.max(0, Math.min(1, x)); };
    return uur < 12 ? tussen((op + half - uur) / (2 * half)) : tussen((uur - (onder - half)) / (2 * half));
  }
  /* Het jaargetij volgt de kalender: herfst en winter hebben een eigen tuin. (De lente-tuin is er nog niet.) */
  function jaargetij() {
    if (S.jaar && S.jaar !== 'kalender') return S.jaar;
    var m = new Date().getMonth();
    return m >= 8 && m <= 10 ? 'herfst' : m === 11 || m <= 1 ? 'winter' : 'zomer';
  }
  function zetJaargetij() {
    // Een ander landschap uit het winkeltje (polder, duinen, bos, heide) heeft een eigen lucht en tuin, en nog geen herfst of winter
    var a = P.stijl.achtergrond || 'eigen', ander = a !== 'eigen';
    var j = ander ? 'zomer' : jaargetij(), eigen = j !== 'zomer';
    el.scherm.dataset.jaar = j; el.scherm.dataset.achtergrond = a;
    if (eigen) el.jaarTuin.src = A + 'achtergronden/tuin-' + j + '.jpg';
    el.jaarTuin.style.display = eigen ? '' : 'none';
    var zet = function (e, naam) { var u = A + 'achtergronden/' + naam + '.jpg'; if (e.getAttribute('src') !== u) e.src = u; };
    zet(el.dagLucht, 'lucht-' + (ander ? a : 'dag')); zet(el.nachtLucht, 'lucht-' + (ander ? a + '-nacht' : 'nacht'));
    zet(el.dagTuin, 'tuin-' + (ander ? a : 'dag'));
    // 's Nachts: dezelfde tuin, in het donker
    zet(el.nachtTuin, 'tuin-' + (ander ? a + '-nacht' : eigen ? j + '-nacht' : 'nacht'));
  }
  /* De maan staat zoals ze vannacht echt staat: 0 = nieuwe maan, 0.5 = volle maan. */
  function maanStand(d) {
    var q = /[?&]maan=([0-9.]+)/.exec(location.search); // om een stand te bekijken: index.html?maan=0.5
    if (q) return parseFloat(q[1]) % 1;
    // Hoek tussen maan en zon aan de hemel (vereenvoudigde reeksen; klopt op ongeveer een uur)
    var t = d.getTime() / 864e5 - 10957.5, g = Math.PI / 180, sin = function (x) { return Math.sin(x * g); };
    var zonM = 357.528 + 0.9856003 * t, zon = 280.46 + 0.9856474 * t + 1.915 * sin(zonM) + 0.02 * sin(2 * zonM);
    var L = 218.316 + 13.176396 * t, M = 134.963 + 13.064993 * t, F = 93.272 + 13.22935 * t, D = L - (280.46 + 0.9856474 * t);
    var maan = L + 6.289 * sin(M) - 1.274 * sin(M - 2 * D) + 0.658 * sin(2 * D) + 0.214 * sin(2 * M) - 0.186 * sin(zonM) - 0.114 * sin(2 * F);
    var p = ((maan - zon) / 360) % 1;
    return p < 0 ? p + 1 : p;
  }
  var maanGetekend = -1;
  function tekenMaan() {
    var p = maanStand(new Date()), naam = ['nieuw', 'wasSikkel', 'eerste', 'wassend', 'vol', 'afnemend', 'laatste', 'afSikkel'][Math.round(p * 8) % 8];
    if (Math.abs(p - maanGetekend) < 0.002) return naam;
    maanGetekend = p;
    var was = p < 0.5, f = was ? p : 1 - p, r = 40, rx = Math.abs(Math.cos(2 * Math.PI * f)) * r;
    // Verlichte kant: de rechterhelft, plus of min de schaduwgrens (een halve ellips)
    var pad = 'M0,-' + r + 'A' + r + ',' + r + ' 0 0 1 0,' + r + 'A' + rx.toFixed(2) + ',' + r + ' 0 0 ' + (f < 0.25 ? 0 : 1) + ' 0,-' + r + 'Z';
    var licht = (1 - Math.cos(2 * Math.PI * p)) / 2;
    // Alleen het verlichte deel is te zien; de donkere kant laat de app weg (besluit eigenaar, 5 december 2026)
    var spiegel = was ? '' : ' transform="scale(-1,1)"';
    el.maan.innerHTML = '<svg viewBox="-56 -56 112 112" width="112" height="112" aria-hidden="true">' +
      '<defs><filter id="maangloed" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>' +
      '<filter id="maanrand" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".9"/></filter>' +
      '<mask id="maanvorm" maskUnits="userSpaceOnUse" x="-56" y="-56" width="112" height="112"><path d="' + pad + '" fill="#fff" filter="url(#maanrand)"' + spiegel + '/></mask></defs>' +
      '<g transform="rotate(-18)">' +
      '<path d="' + pad + '" fill="#FFE2A0" opacity="' + (0.3 + 0.35 * licht).toFixed(2) + '" filter="url(#maangloed)"' + spiegel + '/>' +
      '<g mask="url(#maanvorm)"><image href="' + A + 'weer/volle-maan.png" x="-41" y="-41" width="82" height="82"/>' +
      '<circle r="41" fill="#F8D98C" opacity="' + (0.34 - 0.2 * licht).toFixed(2) + '"/></g>' +
      '</g></svg>';
    return naam;
  }
  function zetTijd() {
    var n = nachtWaarde(), was = S.isNacht;
    S.isNacht = n > 0.5;
    el.nachtLucht.style.opacity = n; el.nachtTuin.style.opacity = n;
    // In de schemering staan zon en maan nooit tegelijk: eerst vervaagt de een, dan komt de ander
    el.zon.style.opacity = S.weer === 'storm' ? 0 : Math.max(0, 1 - 2 * n); el.maan.style.opacity = S.weer === 'storm' ? 0 : Math.max(0, 2 * n - 1);
    var stand = tekenMaan();
    el.hemel.setAttribute('aria-label', T.adem.knop + ' · ' + (S.isNacht ? T.maan[stand] : T.vast.zon));
    el.schemer.style.opacity = 4 * n * (1 - n) * 0.9;
    el.scherm.classList.toggle('nacht', S.isNacht);
    el.scherm.style.setProperty('--avond', n);
    zetJaargetij();
    G.nacht(S.isNacht);
    if (was !== S.isNacht) { bouwDek(false); zetDieren(); }
  }

  /* ---------- De lucht ---------- */
  var VORM = { w1: ['wolken/wolk1', 0.508], w2: ['wolken/wolk2', 0.486], w3: ['wolken/wolk3', 0.572], regen: ['weer/regenwolk', 0.544], donder: ['weer/donderwolk', 0.503], storm2: ['weer/storm2', 0.588], cum1: ['wolken/cum1', 0.576], cum2: ['wolken/cum2', 0.659], cum3: ['wolken/cum3', 0.786], long1: ['wolken/long1', 0.322], long2: ['wolken/long2', 0.372], small1: ['wolken/small1', 0.487], small2: ['wolken/small2', 0.458], tower: ['wolken/tower', 1.057], rain2: ['weer/rain2', 0.579] };
  var TEKEN = { boog: 'weer/regenboog', zon: 'weer/zon', paraplu: 'weer/paraplu', ikook: 'wolken/small1' };
  function flard(t, n) { return t.split(' ').slice(0, n || 4).join(' ').replace(/[.,;:!?]+$/, '') + '…'; }
  function op(y) { return Math.round(84 + (y - 128) * 0.8); }

  function dekLijst() {
    var d = S.deck % 3, storm = S.weer === 'storm';
    return (storm ? V.storm : V.dekken[d]).map(function (c, i) {
      var w = { id: (storm ? 'st' : 'c' + d) + i, slot: i, k: c[0], meta: c[5] + T.wolk.anoniem, tekst: c[6] };
      if (storm) w.inkt = c[0] === 'storm2' || c[0] === 'donder' ? '#F2F4F8' : '';
      else if (S.isNacht && i === 0) { w.id = 'n' + d; w.meta = T.wolk.vannacht + T.wolk.anoniem; w.tekst = V.nacht[d]; }
      if (!storm && S.terug && S.terug.slot === i && !(S.isNacht && i === 0)) { w.id = S.terug.id; w.k = S.terug.k; w.meta = S.terug.meta; w.tekst = S.terug.tekst; }
      w.beeld = VORM[w.k][0]; w.left = c[1]; w.top = op(c[2]); w.w = c[3]; w.flip = c[4]; w.h = Math.round(c[3] * VORM[w.k][1]);
      w.ty = VORM[w.k][1] < 0.4 ? '57%' : VORM[w.k][1] > 0.9 ? '64%' : '59%'; // midden van de tekst, in de buik van de wolk
      w.verborgen = storm ? i === 2 && P.wolken.length > 0 : (S.isNacht && (i === 1 || i === 3)) || (i === 3 && P.wolken.length > 0); // ruimte voor de sterren, of voor je eigen wolkje
      return w;
    });
  }
  function binnen(i, duur, ver) {
    // Vanzelf komen ze een voor een rustig aandrijven, elk zodra zijn voorganger weg is; na een windvlaag snel
    if (S.traag) { var wacht = 9 + (i % 5) * 5; return 'waai 11s cubic-bezier(.2,.5,.3,1) ' + wacht + 's both, ' + (ver ? 'drijfver ' : 'drijf ') + duur + 's ease-in-out ' + (wacht + 11) + 's infinite alternate'; }
    var komt = 2 + i * 0.5;
    return 'waai ' + komt + 's ease-out both, ' + (ver ? 'drijfver ' : 'drijf ') + duur + 's ease-in-out ' + komt + 's infinite alternate';
  }
  function maakWolk(w, animatie) {
    var b = h('button', { class: 'kaal wolk' + (S.weg[w.id] || w.verborgen ? ' weg' : ''), style: 'left:' + w.left + 'px;width:' + w.w + 'px;height:' + w.h + 'px;animation:' + animatie, onclick: function () { openWolk(w); } },
      h('img', { class: 'wolkbeeld', src: A + VORM[w.k][0] + '.png', alt: '', style: 'transform:scaleX(' + w.flip + ')' }),
      h('img', { class: 'teken', alt: '' }),
      h('span', { class: 'flard', style: 'top:' + w.ty + (w.inkt ? ';color:' + w.inkt : '') }, flard(w.tekst, w.w < 190 ? 3 : 4)));
    b.dataset.y = w.top;
    wolkEl[w.id] = b;
    zetTeken(w.id);
    return b;
  }
  function zetTeken(id) {
    var b = wolkEl[id]; if (!b) return;
    var t = b.querySelector('.teken'), soort = S.gebaar[id];
    if (soort) t.src = A + TEKEN[soort] + '.png';
    t.style.opacity = soort ? 1 : 0;
  }
  function bouwDek(metWind, behoud) {
    var dek = el.dek; if (!behoud) dek.textContent = ''; // behoud: de oude wolkjes drijven nog weg terwijl de nieuwe komen
    var d = S.deck % 3, storm = S.weer === 'storm', vast = function (n) { return metWind && S.weer !== 'windstil' ? n : 'none'; };
    S.dek = dekLijst(); S.dekRust = 0;
    // Wolkjes van ver weg: klein, vaag, met drie puntjes
    // Ze zoeken een plek waar niets voor hangt, anders raak je ze kwijt achter een grote wolk
    var bezet = S.dek.filter(function (w) { return !w.verborgen; }).map(function (w) { return [w.left - 6, w.top, w.w + 46, w.h]; });
    bezet.push([256, 64, 134, 124]); // zon of maan
    if (S.isNacht) V.sterren.forEach(function (s) { bezet.push([s.left, s.top - 6, 190, 56]); });
    if (storm || d !== 1) bezet.push([84, 520, 240, 78]);
    if (P.wolken.length) bezet.push([56, 350, 290, 190]);
    var plekken = [[150, 78], [4, 222], [286, 318], [8, 96], [282, 204], [6, 330], [270, 420], [10, 440], [150, 250], [286, 470], [140, 400], [20, 500]];
    var raakt = function (x, y, br, ho) { return bezet.reduce(function (som, r) { var ox = Math.min(x + br + 14, r[0] + r[2]) - Math.max(x, r[0]), oy = Math.min(y + ho, r[1] + r[3]) - Math.max(y, r[1]); return som + (ox > 0 && oy > 0 ? ox * oy : 0); }, 0); };
    // Waar de wind vandaan komt: uit eigen land geen wolkjes van ver weg, uit Europa minder dan uit de hele wereld
    [[150, 78, 88, 1, 34], [4, 222, 108, -1, 46], [286, 318, 96, 1, 40]].slice(0, P.wind === 'land' ? 0 : P.wind === 'europa' ? 2 : 3).forEach(function (p, i) {
      var hoog = Math.max(48, Math.round(p[2] * VORM[V.ver[d][i][0]][1])), beste = null;
      plekken.forEach(function (q) { var x = Math.min(q[0], 386 - p[2]), r = raakt(x, q[1], p[2], hoog); if (!beste || r < beste[2]) beste = [x, q[1], r]; });
      p[0] = beste[0]; p[1] = beste[1]; bezet.push([p[0], p[1], p[2] + 14, hoog]);
      var c = V.ver[d][i], o = { id: 'f' + d + i, beeld: VORM[c[0]][0], tekst: c[1], meta: vul(T.wolk.verMeta, { taal: c[2] }) };
      var b = h('button', { class: 'kaal wolk ver' + (S.weg[o.id] ? ' weg' : ''), 'aria-label': T.wolk.verAria, style: 'left:' + p[0] + 'px;width:' + p[2] + 'px;height:' + Math.max(48, Math.round(p[2] * VORM[c[0]][1])) + 'px;animation:' + vast(binnen(i + 2, p[4] + 14, true)), onclick: function () { openWolk(o); } },
        h('img', { class: 'wolkbeeld', src: A + VORM[c[0]][0] + '.png', alt: '', style: 'transform:scaleX(' + p[3] + ')' }),
        h('span', { class: 'puntjes', 'aria-hidden': 'true' }, '···'));
      b.dataset.y = p[1]; wolkEl[o.id] = b; dek.appendChild(b);
    });
    // Sterren: alleen 's nachts
    if (S.isNacht) V.sterren.forEach(function (s) {
      var b = h('button', { class: 'kaal ster', style: 'left:' + s.left + 'px', onclick: function () { G.fx('tik'); vanaf(b); S.open = { id: s.id, tekst: s.tekst, meta: T.wolk.sterMeta }; S.gezegd = ''; teken(true); } },
        h('img', { src: A + 'weer/ster.png', alt: '' }), h('span', null, flard(s.tekst)));
      b.dataset.y = s.top; dek.appendChild(b);
    });
    // Eén wolkje van de lucht zelf (niet bij elk wolkendek)
    if (storm || d !== 1) {
      // Elke dag, en bij elk nieuw wolkendek, een ander stukje: een haiku, een gedichtje of een zacht woord
      var nu = new Date(), beurt = Math.floor((Date.UTC(nu.getFullYear(), nu.getMonth(), nu.getDate()) - Date.UTC(nu.getFullYear(), 0, 0)) / 864e5) + Math.floor(S.deck / 3);
      var post = function (id, lijst) { var k = lijst[beurt % lijst.length], soort = T.wolk.post[k[0]]; return { id: id, app: 'post', label: soort, soort: soort, tekst: k[1], meta: vul(T.wolk.postMeta, { soort: soort.toLowerCase() }) }; };
      var app = storm ? post('app-s', V.stormpost) : d === 2 ? { id: 'app-v', app: 'vraag', label: T.wolk.vraag, tekst: V.vraag, meta: T.wolk.vraagMeta } : post('app-h', V.luchtpost);
      var ab = h('button', { class: 'kaal wolk eigenlucht' + (S.weg[app.id] ? ' weg' : ''), 'aria-label': T.wolk.luchtAria, style: 'animation:' + vast(binnen(3, 26)), onclick: function () { G.fx('tik'); vanaf(ab); S.open = app; S.gezegd = ''; teken(true); } },
        h('img', { class: 'wolkbeeld', src: A + 'wolken/veil2.png', alt: '' }),
        h('span', null, h('img', { src: A + 'weer/blad.png', alt: '', style: 'width:18px' }), app.label));
      ab.dataset.y = 520; wolkEl[app.id] = ab; dek.appendChild(ab);
    }
    S.dek.forEach(function (w, i) { dek.appendChild(maakWolk(w, vast(binnen(i, 22)))); }); // allemaal even snel: zo schuiven ze niet over elkaar
    // Elk wolkje onthoudt zijn beurt, zodat het later op hetzelfde moment wegdrijft als waarop zijn opvolger komt
    var nv = 0, nw = 0;
    Array.prototype.forEach.call(dek.children, function (b) {
      if (b.dataset.beurt) return;
      b.dataset.beurt = b.classList.contains('ver') ? (nv++ + 2) % 5 : b.classList.contains('eigenlucht') ? 3 : b.classList.contains('ster') ? 0 : nw++ % 5;
    });
    zetY();
  }
  /* Vanzelf verversen: de wolken drijven rustig het beeld uit en er drijven nieuwe binnen. De windknop doet hetzelfde, maar snel. */
  function nieuwDek(traag) {
    // Niet alles is nieuw: een wolkje dat nog niet is opgelost, kan terugkomen
    var over = S.dek.filter(function (w) { return !S.weg[w.id] && !w.verborgen && w.id.charAt(0) === 'c'; });
    var t = over.length && Math.random() < 0.7 ? over[Math.floor(Math.random() * over.length)] : null;
    S.terug = t ? { slot: Math.floor(Math.random() * 4), id: t.id, k: t.k, meta: t.meta, tekst: t.tekst } : null;
    S.deck++; S.vlaag = false; el.bries.textContent = '';
    S.traag = !!traag; bouwDek(true, !!traag); S.traag = false;
  }
  function houPlek(b) { // begin waar het wolkje nu hangt, zodat het niet verspringt
    var c = getComputedStyle(b), m = c.transform.match(/matrix\(([^)]+)\)/), d = m ? m[1].split(',') : [];
    b.style.setProperty('--x0', (parseFloat(d[4]) || 0) + 'px'); b.style.setProperty('--y0', (parseFloat(d[5]) || 0) + 'px'); b.style.setProperty('--o0', c.opacity);
  }
  function drijfUit() {
    if (S.vlaag) return;
    // Een voor een: elk wolkje drijft op zijn eigen moment weg, en zijn opvolger drijft daarna binnen. De lucht is nooit leeg.
    Array.prototype.slice.call(el.dek.children).forEach(function (b, i) {
      setTimeout(function () {
        if (!b.parentNode) return;
        houPlek(b); b.style.animation = 'zweefuit 14s cubic-bezier(.45,0,.8,.6) both';
        setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 14200);
      }, (+b.dataset.beurt || 0) * 5000);
    });
    nieuwDek(true);
    S.vlaag = 'traag';
    klokken.drijf = setTimeout(function () { klokken.drijf = 0; if (S.vlaag === 'traag') S.vlaag = false; }, 42000);
  }
  function vlaag(kost) {
    if (S.vlaag === true) return;
    clearTimeout(klokken.drijf); klokken.drijf = 0; // de knop versnelt het wegdrijven
    if (kost) {
      if (P.munten < 1) { bericht(T.wolk.geenMuntjeWind); return; }
      P.munten -= kost; bewaar();
    }
    S.vlaag = true; G.fx('blad');
    el.bries.textContent = '';
    el.bries.appendChild(h('img', { src: A + 'weer/windlijn.png', alt: '', style: 'top:' + sy(200) + 'px;width:280px;animation:bries 1.7s ease-in-out both' }));
    el.bries.appendChild(h('img', { src: A + 'weer/windlijn.png', alt: '', style: 'top:' + sy(430) + 'px;width:210px;animation:bries 1.6s ease-in-out .25s both' }));
    Array.prototype.forEach.call(el.dek.children, function (b, i) { houPlek(b); b.style.animation = 'uit 1.5s ease-in ' + (i % 4) * 0.12 + 's both'; });
    tekenVast();
    setTimeout(function () { nieuwDek(false);
    }, 1900);
  }
  function rustig() {
    return S.weer !== 'storm' && S.weer !== 'windstil' && !S.open && !S.stap && !S.dagboek && !S.menu && !S.info && !P.welkom && !S.opgegraven && !S.bewerk && S.view === 'lucht' && !document.hidden;
  }

  /* Waar het wolkje hing: van daaruit zoomt het geopende wolkje in */
  function vanaf(e) {
    if (!e) { S.van = null; return; }
    var r = e.getBoundingClientRect(), s = el.scherm.getBoundingClientRect(), k = s.width / 390;
    S.van = { dx: Math.round((r.left + r.width / 2 - s.left) / k - 195), dy: Math.round((r.top + r.height / 2 - s.top) / k - L.H / 2 + 60), k: Math.max(0.2, Math.min(0.7, r.width / k / 300)) };
  }
  function openWolk(w) {
    var b = wolkEl[w.id];
    G.fx('tik'); vanaf(b);
    var verder = function () {
      if (b) b.classList.remove('tik');
      if (w.eigen) { S.open = w; S.gezegd = T.wolk.jouwWolkje; teken(true); return; }
      var betaald = S.betaald[w.id];
      if (!betaald && P.munten < 1) { S.open = { id: 'leeg', leeg: true, tekst: T.wolk.muntjesOp, meta: T.wolk.muntjesOpMeta }; S.gezegd = ''; teken(true); return; }
      if (!betaald) { P.munten--; S.betaald[w.id] = true; bewaar(); }
      S.open = w; S.gezegd = betaald ? '' : T.wolk.gafMuntje; teken(true);
    };
    // Het wolkje deint even mee met je vinger, en gaat dan open
    if (!b || S.tikt || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { if (!S.tikt) verder(); return; }
    S.tikt = true; b.classList.add('tik');
    setTimeout(function () { S.tikt = false; verder(); }, 190);
  }
  function sluitWolk() { S.open = null; S.gezegd = ''; S.melden = false; stopLezen(); }
  /* Sluiten met beweging: terug naar zijn plek ('dicht') of weggeblazen ('blaas') */
  function sluitZacht(soort, na) {
    var e = document.getElementById('open');
    var klaar = function () { sluitWolk(); if (na) na(); teken(); };
    if (!e || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { klaar(); return; }
    stopLezen(); e.classList.remove('nieuw'); e.classList.add(soort);
    setTimeout(klaar, 420);
  }
  function blaasWeg(id) { S.weg[id] = true; if (wolkEl[id]) wolkEl[id].classList.add('weg'); }
  var leest = false;
  function leesVoor(tekst) {
    try {
      var u = new SpeechSynthesisUtterance(tekst); u.lang = 'nl-NL'; u.rate = 0.9;
      u.onend = u.onerror = function () { leest = false; G.pauze(false); };
      window.speechSynthesis.cancel(); leest = true; G.pauze(true); window.speechSynthesis.speak(u);
    } catch (e) { S.gezegd = T.wolk.leesNiet; teken(); }
  }
  function stopLezen() { if (leest) { try { window.speechSynthesis.cancel(); } catch (e) {} leest = false; G.pauze(false); } }

  /* ---------- Eigen wolkjes ---------- */
  function voegEigen(w, nieuw) {
    var n = w.n, o = { id: w.id, eigen: true, beeld: 'wolken/' + ['wolk2', 'wolk1', 'wolk3'][w.n % 3], tekst: w.tekst, meta: w.tuin ? T.wolk.tuinMeta : T.wolk.jouwMeta };
    var breed = [220, 196, 180][n % 3];
    var b = h('button', { class: 'kaal wolk eigenwolk', title: T.wolk.vanJou, style: 'left:' + (60 + (n % 2) * 50) + 'px;width:' + breed + 'px;height:' + [107, 100, 103][n % 3] + 'px;animation:' + (nieuw ? 'stijg 2.4s ease-out both, ' : '') + 'drijf 22s ease-in-out ' + (nieuw ? 2.4 : 0) + 's infinite alternate', onclick: function () { openWolk(o); } },
      h('img', { class: 'wolkbeeld', src: A + 'wolken/' + ['wolk2', 'wolk1', 'wolk3'][n % 3] + '.png', alt: '' }),
      h('img', { class: 'teken', alt: '' }),
      h('span', { class: 'flard', style: 'top:59%' }, flard(w.tekst, 4)));
    if (Date.now() - w.gemaakt > LEVEN - DUN) b.classList.add('dun');
    b.dataset.y = 426 - (n % 3) * 34;
    wolkEl[w.id] = b; el.eigen.appendChild(b); zetTeken(w.id); zetY();
  }
  function planWolk(w) {
    var oud = Date.now() - w.gemaakt;
    if (!w.tuin && oud < 8000) setTimeout(function () {
      if (!P.wolken.some(function (x) { return x.id === w.id; })) return;
      S.gebaar[w.id] = 'boog'; zetTeken(w.id); bericht(T.wolk.kreegBoog);
    }, 8000 - oud);
    setTimeout(function () { if (wolkEl[w.id]) wolkEl[w.id].classList.add('dun'); }, Math.max(0, LEVEN - DUN - oud));
    setTimeout(function () {
      P.wolken = P.wolken.filter(function (x) { return x.id !== w.id; }); bewaar();
      if (wolkEl[w.id]) wolkEl[w.id].classList.add('weg');
      if (S.open && S.open.id === w.id) { sluitWolk(); teken(); }
      bericht(w.tuin ? T.wolk.opgelostTuin : T.wolk.opgelost);
    }, Math.max(0, LEVEN - oud));
  }
  function laatLos(tekst, uitTuin) {
    var w = { id: nieuwId('m'), n: P.wolken.length + P.volg, tekst: tekst, gemaakt: Date.now(), tuin: !!uitTuin };
    P.wolken.push(w); daad('wolk');
    if (!uitTuin) P.munten += 2;
    bewaar();
    S.view = 'lucht'; S.dagboek = false; plaatsWereld();
    S.dek.forEach(function (c) { if (c.slot === (S.weer === 'storm' ? 2 : 3) && wolkEl[c.id]) { c.verborgen = true; wolkEl[c.id].classList.add('weg'); } });
    voegEigen(w, true); planWolk(w);
  }

  /* ---------- Het weer bij mij: de gebruiker kiest zelf, de app legt nooit een stemming op ---------- */
  var micGeprobeerd = false;
  function zetWeer() {
    var storm = S.weer === 'storm';
    el.tint.style.background = storm ? 'rgba(38,46,68,.58)' : S.weer === 'zon' ? 'rgba(255,238,180,.24)' : S.weer === 'windstil' ? 'rgba(214,222,228,.34)' : 'rgba(255,255,255,0)';
    el.regen.style.opacity = storm ? 1 : 0;
    el.flits.style.animation = storm ? 'flits 9s ease-in-out infinite' : 'none';
    el.boog.classList.toggle('onzichtbaar', S.weer !== 'zon');
    el.scherm.classList.toggle('storm', storm);
    bouwDek(true); zetTijd(); zetDieren(); tekenVast();
  }
  function beginWeer(w) {
    clearTimeout(klokken.storm); clearTimeout(klokken.zon); micGeprobeerd = false;
    S.weer = w; S.menu = false; S.view = 'lucht'; plaatsWereld(); zetWeer(); teken();
    if (w === 'storm') {
      G.fx('donder'); bericht(T.weer.stormStart);
      klokken.zon = setTimeout(function () { if (S.weer === 'storm') bericht(T.weer.kreegZon); }, 15000);
      klokken.storm = setTimeout(function () { if (S.weer === 'storm') klaarOp(T.weer.trektVoorbij); }, 120000);
    } else if (w === 'zon') bericht(T.weer.zonStart);
    else if (w === 'windstil') bericht(T.weer.windstilStart);
  }
  function klaarOp(tekst) {
    clearTimeout(klokken.storm); clearTimeout(klokken.zon);
    G.fx('blad'); S.weer = 'gewoon'; zetWeer(); bericht(tekst || T.weer.klaartOp);
  }
  /* De storm wegblazen: echt in de microfoon blazen, of nog een keer tikken */
  function blaasStorm() {
    if (micGeprobeerd || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { klaarOp(T.weer.weggeblazen); return; }
    micGeprobeerd = true; bericht(T.weer.blaasZacht);
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stroom) {
      var C = window.AudioContext || window.webkitAudioContext, ctx = new C(), meter = ctx.createAnalyser(); meter.fftSize = 512;
      ctx.createMediaStreamSource(stroom).connect(meter);
      var buf = new Uint8Array(meter.fftSize), raak = 0, tikken = 0;
      var stop = function () { clearInterval(klok); stroom.getTracks().forEach(function (t) { t.stop(); }); try { ctx.close(); } catch (e) {} };
      var klok = setInterval(function () {
        meter.getByteTimeDomainData(buf);
        var som = 0; for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; som += v * v; }
        raak = Math.sqrt(som / buf.length) > 0.12 ? raak + 1 : 0; tikken++;
        if (raak >= 4) { stop(); if (S.weer === 'storm') klaarOp(T.weer.weggeblazen); }
        else if (tikken > 70 || S.weer !== 'storm') { stop(); if (S.weer === 'storm') bericht(T.weer.nogEens); }
      }, 100);
    }).catch(function () { if (S.weer === 'storm') klaarOp(T.weer.weggeblazen); });
  }

  /* ---------- De tuin ---------- */
  var PLEK = [[6, 440], [76, 470], [146, 436], [196, 596], [72, 626]];
  var PLANT = { zaadje: ['tuin/zaadje', 40], sprietje: ['tuin/sprietje', 54], bloem: ['tuin/bloem', 62], struik: ['tuin/struik', 84], boom: ['tuin/boom', 108] };
  function planten() {
    var eigen = P.planten.map(function (p, i) {
      var xy = PLEK[i % PLEK.length], schuif = Math.floor(i / PLEK.length) * 14;
      return { id: p.id, eigen: true, soort: 'zaadje', left: xy[0] + schuif, top: xy[1] + schuif, w: 44, bordje: p.bordje, tekst: p.tekst, bron: p.bron };
    });
    return V.planten.filter(function (p) { return !P.plantWeg[p.id]; }).concat(eigen);
  }
  /* Wie een plekje water geeft, ziet het groeien: sprietje, bloem, boom. Aandacht laat het groeien. */
  /* Fases: zaadje, spruit, bloem, struikje, boom. In de echte app telt water geven één keer per dag: na 1, 7, 20 en 40 dagen.
     Dagen hoeven niet achter elkaar, en er verwelkt nooit iets. In de demo telt elke keer, met kortere stappen, zodat je het kunt laten zien. */
  var GROEI = ['zaadje', 'sprietje', 'bloem', 'struik', 'boom'], GROEI_DAGEN = [1, 7, 20, 40], GROEI_DEMO = [1, 3, 5, 8], DEMO_GROEI = true;
  function gegroeid(p) {
    var stap = DEMO_GROEI ? GROEI_DEMO : GROEI_DAGEN, begin = GROEI.indexOf(p.soort), w = (P.water || {})[p.id];
    var n = (typeof w === 'number' ? w : w ? w.n : 0) + (begin > 0 ? stap[begin - 1] : 0);
    return GROEI[stap.filter(function (x) { return n >= x; }).length];
  }
  function geefWater(p) {
    var was = gegroeid(p);
    if (!P.water) P.water = {};
    var w = P.water[p.id]; if (typeof w === 'number') w = { n: w, dag: '' };
    w = w || { n: 0, dag: '' };
    if (DEMO_GROEI || w.dag !== vandaag()) { w.n++; w.dag = vandaag(); } // één keer per dag telt
    P.water[p.id] = w; bewaar();
    var nu = gegroeid(p);
    S.opgegraven = null; teken();
    var waar = planten().filter(function (q) { return q.id === p.id; })[0];
    var stil = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (waar && !stil) {
      var g = h('img', { class: 'giet', src: A + 'tuin/gieter-giet.png', alt: '', style: 'left:' + Math.min(250, waar.left + 52) + 'px;top:' + (waar.top - 96) + 'px' });
      el.tuin.appendChild(g); setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); }, 4400);
    }
    if (nu === was) { bericht(T.tuin.waterGegeven); return; }
    // Eerst gieten; pas als de gieter weg is, groeit het plantje, met een paar blaadjes die opdwarrelen
    var groei = function () {
      bouwTuin(p.id); bericht(T.tuin.gegroeid[nu]);
      if (waar) [[-30, -8, 0], [34, -22, .12], [-12, -44, .24], [26, 6, .3], [4, -30, .4]].forEach(function (b) {
        var e = h('img', { class: 'groeiblad', src: A + 'weer/blad.png', alt: '', style: 'left:' + (waar.left + 51 + b[0]) + 'px;top:' + (waar.top + 26 + b[1]) + 'px;animation-delay:' + (0.3 + b[2] * 2) + 's' });
        el.tuin.appendChild(e); setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 4500);
      });
    };
    if (stil) groei(); else setTimeout(groei, 4100);
  }
  function bouwTuin(nieuwePlant) {
    var t = el.tuin; t.textContent = '';
    t.appendChild(h('button', { id: 'boek', class: 'kaal', 'aria-label': T.tuin.dagboekOpen, onclick: openDagboek }, h('span'), h('img', { src: boekPlaatje(P.stijl.omslag), class: P.stijl.omslag && P.stijl.omslag !== 'rood' ? 'sierboek' : '', alt: '' })));
    t.appendChild(h('button', { id: 'schep', class: 'kaal', 'aria-label': T.tuin.schep, onclick: function () { G.fx('schep'); beginSchrijven('plekje'); } }, h('span'), h('img', { src: A + 'tuin/schepplat.png', alt: '' })));
    planten().forEach(function (p) {
      t.appendChild(h('button', { class: 'kaal plant', 'aria-label': p.bordje || T.tuin.plant, style: 'left:' + p.left + 'px;top:' + p.top + 'px;' + (p.id === nieuwePlant ? 'animation:pop 1s ease-out both' : ''), onclick: function () { G.fx('schep'); S.opgegraven = p; S.losZeker = false; teken(true); } },
        h('img', { src: A + PLANT[gegroeid(p)][0] + '.png', alt: '', style: 'width:' + (p.eigen && gegroeid(p) === 'sprietje' ? 44 : PLANT[gegroeid(p)][1]) + 'px' + (gegroeid(p) === 'zaadje' ? ';margin-top:26px' : '') }),
        p.bordje ? h('span', null, p.bordje) : null));
    });
    // Twee kopjes thee op het bankje: iemand heeft iets met je gedeeld en wacht op je antwoord
    var gedeeld = P.inkomend.staat === 'vraag' && V.momenten.filter(function (m) { return m.inkomend && !P.weg[m.id]; })[0];
    if (gedeeld) t.appendChild(h('button', { id: 'thee', class: 'kaal', 'aria-label': vul(T.tuin.thee, { naam: gedeeld.inkomend }), onclick: function () { openDagboek(); S.naar = gedeeld.id; teken(true); } }, h('span'), h('img', { src: A + 'tuin/thee.png', alt: '' })));
    // Diertjes: overdag één gast, 's nachts een uiltje en vuurvliegjes
    el.konijn = h('button', { class: 'kaal dier', 'aria-label': T.tuin.konijn, style: 'left:280px;top:636px;width:70px;height:72px', onclick: konijnTik }, h('i', { class: 'schaduw' }), h('img', { src: A + 'dieren/konijn.png', alt: '', style: 'width:64px' }));
    el.konijnHup = h('div', { class: 'hupper', style: 'position:absolute;left:274px;top:650px;width:78px;opacity:0;pointer-events:none' }, h('i', { class: 'schaduw' }), h('img', { src: A + 'dieren/konijnhop.png', alt: '', style: 'width:78px' }));
    el.vlinder = h('button', { id: 'vlinder', class: 'kaal dier vliegt', 'aria-label': T.tuin.vlinder, onclick: vlinderTik }, h('img', { src: A + 'dieren/vlinder.png', alt: '' }));
    zetVlinder(); el.vlinder.style.animation = 'landen 2.6s ease-out both'; clearTimeout(klokken.vlinder); klokken.vlinder = setTimeout(function () { el.vlinder.classList.remove('vliegt'); }, 2600);
    el.uil = h('button', { class: 'kaal dier', 'aria-label': T.tuin.uil, style: 'left:40px;top:148px;width:56px;height:66px;transition:opacity 1.6s ease', onclick: function () { S.uilSlaapt = !S.uilSlaapt; el.uil.firstChild.src = A + 'dieren/' + (S.uilSlaapt ? 'uilslaap' : 'uil') + '.png'; } }, h('img', { src: A + 'dieren/uil.png', alt: '', style: 'width:46px' }));
    el.vuur = h('div', { id: 'vuurvliegjes', 'aria-hidden': 'true' },
      h('img', { src: A + 'dieren/vuurvlieg.png', alt: '', style: 'left:200px;top:520px;width:26px;animation:fladder 24s ease-in-out infinite, puls 2.6s ease-in-out infinite' }),
      h('img', { src: A + 'dieren/vuurvlieg.png', alt: '', style: 'left:70px;top:600px;width:22px;animation:fladder 31s ease-in-out -9s infinite, puls 3.1s ease-in-out infinite' }));
    el.robin = h('button', { class: 'kaal dier', 'aria-label': T.tuin.robin, style: 'left:38px;top:164px;width:58px;height:48px', onclick: robinTik }, h('i', { class: 'schaduw klein' }), h('img', { src: A + 'dieren/robin.png', alt: '', style: 'width:48px' }));
    el.robinVlieg = h('img', { src: A + 'dieren/robinvlieg.png', alt: '', style: 'position:absolute;left:30px;top:140px;width:66px;opacity:0;pointer-events:none' });
    [el.konijn, el.konijnHup, el.vlinder, el.uil, el.vuur, el.robin, el.robinVlieg].forEach(function (e) { t.appendChild(e); });
    zetDieren();
  }
  function zetDieren() {
    if (!el.robin) return;
    var dag = !S.isNacht && S.weer !== 'storm';
    el.robin.classList.toggle('onzichtbaar', !(dag && S.gast === 'robin' && !klokken.robin));
    el.konijn.classList.toggle('onzichtbaar', !(dag && S.gast === 'konijn' && !klokken.konijn));
    el.vlinder.classList.toggle('onzichtbaar', !(dag && S.gast === 'vlinder'));
    el.uil.classList.toggle('onzichtbaar', !S.isNacht);
    el.vuur.style.opacity = S.isNacht && S.weer !== 'storm' ? 1 : 0;
  }
  /* De vlinder zit op een bloem in je tuin. Tik je hem aan, dan fladdert hij op en landt hij weer (op een andere bloem als die er is). */
  function vlinderPlek() {
    var bloemen = planten().filter(function (p) { return gegroeid(p) === 'bloem'; });
    if (!bloemen.length) return [58, 452]; // geen eigen bloem: op de klaver in het gras
    var b = bloemen[(S.vlinderBloem || 0) % bloemen.length];
    return [b.left + 44, b.top - 12];
  }
  function zetVlinder() { var xy = vlinderPlek(); el.vlinder.style.left = xy[0] + 'px'; el.vlinder.style.top = xy[1] + 'px'; }
  function vlinderTik() {
    G.fx('blad'); S.vlinderBloem = (S.vlinderBloem || 0) + 1;
    el.vlinder.classList.add('vliegt'); el.vlinder.style.animation = 'none'; void el.vlinder.offsetWidth; el.vlinder.style.animation = 'rondje 2.4s ease-in-out both';
    zetVlinder();
    clearTimeout(klokken.vlinder); klokken.vlinder = setTimeout(function () { el.vlinder.classList.remove('vliegt'); }, 2400);
  }
  function robinTik() {
    klokken.robin = setTimeout(function () {
      el.robinVlieg.style.animation = 'vliegterug 2.6s ease-out both';
      klokken.robin = setTimeout(function () { klokken.robin = 0; el.robinVlieg.style.animation = 'none'; zetDieren(); }, 2350);
    }, 9000);
    el.robinVlieg.style.animation = 'vlieg 2.2s ease-in both'; zetDieren();
  }
  /* De tuin leeft: af en toe hupt het konijntje uit zichzelf weg en komt het terug (niet als je om minder beweging hebt gevraagd) */
  setInterval(function () {
    if (!el.konijn || document.hidden || S.view !== 'tuin' || S.dagboek || S.menu || S.opgegraven || klokken.konijn) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!el.konijn.classList.contains('onzichtbaar') && Math.random() < 0.5) konijnTik();
  }, 24000);
  function konijnTik() {
    klokken.konijn = setTimeout(function () {
      el.konijnHup.classList.add('terug'); el.konijnHup.style.animation = 'hupterug .85s linear both';
      klokken.konijn = setTimeout(function () { klokken.konijn = 0; el.konijnHup.style.animation = 'none'; el.konijnHup.classList.remove('terug', 'springt'); zetDieren(); el.konijn.classList.remove('landt'); void el.konijn.offsetWidth; el.konijn.classList.add('landt'); }, 800);
    }, 8000);
    el.konijnHup.classList.add('springt'); el.konijnHup.style.animation = 'hupweg .8s linear both'; zetDieren(); // in één sprong weg
  }
  function geefPlekje(tekst, bordje, bron) {
    var p = { id: nieuwId('g'), tekst: tekst, bordje: bordje || '', bron: bron || '' };
    P.planten.push(p); daad('plekje');
    if (bron) P.begraven[bron] = true;
    bewaar(); G.fx('schep');
    S.dagboek = false; S.sprong = ''; S.view = 'tuin'; plaatsWereld(); bouwTuin(p.id);
  }
  function haalPlantWeg(p) {
    if (p.eigen) P.planten = P.planten.filter(function (x) { return x.id !== p.id; });
    else P.plantWeg[p.id] = true;
  }

  /* ---------- Het dagboek: de momenten op volgorde van het leven ---------- */
  /* Proefstand (alleen in de demo, wordt niet bewaard): honderd voorbeeld-herinneringen, om te zien hoe een vol dagboek werkt */
  var proefLijst = null;
  function proefMomenten() {
    if (proefLijst) return proefLijst;
    proefLijst = [];
    for (var k = 0; k < 100; k++) {
      var jaar = 1975 + Math.floor(k / 2), t = T.proef.titels[k % T.proef.titels.length];
      proefLijst.push({ id: 'proef' + k, datum: jaar + '-' + ('0' + (1 + (k * 5) % 12)).slice(-2) + '-' + ('0' + (1 + (k * 7) % 27)).slice(-2), titel: t + ' (' + jaar + ')', tekst: T.proef.tekst });
    }
    return proefLijst;
  }
  var proefG = null, proefM = null;
  function gedachtenLijst() {
    if (!S.proef) return P.gedachten;
    if (!proefG) { proefG = []; for (var k = 0; k < 100; k++) { var d = new Date(Date.now() - k * 5.3 * 864e5); proefG.push({ id: 'proefg' + k, proef: true, tekst: T.proef.gedachten[k % T.proef.gedachten.length], datum: d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }); } }
    return P.gedachten.filter(function (g) { return g.datum; }).concat(proefG).concat(P.gedachten.filter(function (g) { return !g.datum; }));
  }
  function mensenLijst() {
    if (!S.proef) return P.mensen;
    if (!proefM) proefM = T.proef.mensen.map(function (m, k) { return { id: 'proefm' + k, proef: true, naam: m[0], wie: m[1], verhaal: T.proef.tekst, foto: '' }; });
    return P.mensen.concat(proefM);
  }
  function momenten() {
    var jaar = parseInt(P.geboorte, 10), heeftJaar = jaar > 1880 && jaar < 2030;
    return P.momenten.concat(V.momenten).concat(S.proef ? proefMomenten() : []).filter(function (m) { return !P.begraven[m.id] && !P.weg[m.id]; }).map(function (m) {
      var e = {}, k; for (k in m) e[k] = m[k]; for (k in P.wijzig[m.id] || {}) e[k] = P.wijzig[m.id][k];
      if (e.leeftijd) {
        var n = parseFloat((String(e.leeftijd).replace(',', '.').match(/[0-9.]+/) || [0])[0]) || 0;
        e.y = heeftJaar ? jaar + n : n;
        e.label = vul(T.dagboek.ikWas, { leeftijd: e.leeftijd }) + (heeftJaar ? vul(T.dagboek.rond, { jaar: Math.round(e.y) }) : '');
        e.wanneer = heeftJaar ? vul(T.dagboek.rondJaar, { jaar: Math.round(e.y) }) : vul(T.dagboek.ongeveer, { leeftijd: e.leeftijd });
      } else if (e.vroeger) {
        e.y = -1; e.label = e.kaal = T.dagboek.vroeger; e.wanneer = T.dagboek.vroegerKort;
      } else {
        var d = new Date((e.datum || vandaag()) + 'T12:00:00');
        e.y = d.getFullYear() + d.getMonth() / 12 + d.getDate() / 400;
        e.kaal = e.alleenJaar ? String(d.getFullYear()) : datumTekst(e.datum || vandaag());
        e.label = e.etiket || e.kaal + (e.toen ? T.dagboek.waarWasJe : e.speciaal ? T.dagboek.speciaal : '');
        e.wanneer = String(d.getFullYear());
      }
      e.dicht = !!e.slot && !S.ontgrendeld;
      e.kop = e.dicht ? T.slot.titel : e.titel;
      return e;
    }).filter(function (e) { return !(e.inkomend && P.inkomend.staat === 'nee'); }).sort(function (a, b) { return a.y - b.y; });
  }
  function boekPlaatje(k) { return A + 'tuin/dagboek-' + (!k || k === 'rood' ? 'dicht' : k) + '.png'; }
  function openDagboek() { G.fx('blad'); S.dagboek = true; S.sprong = ''; S.omslag = false; if (P.lint) S.naar = P.lint; teken(true); }
  function sluitDagboek() { G.fx('blad'); S.meer = false; S.dagboek = false; S.sprong = ''; S.ontgrendeld = false; teken(); }
  function slaOm(i, richting) { G.fx('papier'); S.meer = false; S.blz = i; S.naar = ''; S.sprong = ''; S.sla = richting; teken(); }

  /* ---------- Schrijven: eerst vertellen, daarna kiezen ---------- */
  function beginSchrijven(alleen, spreken) {
    S.f = leegFormulier(alleen); S.stap = 'kies'; S.fout = ''; S.tip = false;
    if (alleen !== 'dagboek') S.dagboek = false;
    if (spreken) spreekStart();
    teken(true);
  }
  function sluitSchrijven() { spreekStop(); S.stap = ''; S.f = null; S.wacht = null; S.fout = ''; }
  function spreekStart() {
    var R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) { S.spreekt = false; S.fout = T.schrijf.spreektNiet; return; }
    try {
      var r = new R(), basis = S.f.tekst.trim() ? S.f.tekst.trim() + ' ' : '';
      r.lang = 'nl-NL'; r.continuous = true; r.interimResults = true;
      r.onresult = function (e) {
        var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
        if (!S.f) return;
        S.f.tekst = basis + t;
        var veld = document.getElementById('schrijfveld'); if (veld) veld.value = S.f.tekst;
      };
      r.onerror = function (e) { if (e.error !== 'no-speech' && e.error !== 'aborted') S.fout = T.schrijf.spreektNiet; };
      r.onend = function () { if (herken === r) { herken = null; S.spreekt = false; G.pauze(false); if (S.stap === 'kies') teken(); } };
      r.start(); herken = r; S.spreekt = true; S.fout = ''; G.pauze(true);
    } catch (e) { S.spreekt = false; S.fout = T.schrijf.spreektNiet; }
  }
  function spreekStop() {
    var r = herken; herken = null; S.spreekt = false;
    if (r) { try { r.stop(); } catch (e) {} }
    G.pauze(false);
  }
  function heeftTekst() {
    if (S.f.tekst.trim()) return true;
    S.fout = T.schrijf.eerstIets; teken(); return false;
  }
  /* Profielfoto: klein en vierkant (uit het midden gesneden), blijft op dit toestel */
  function leesProfiel(bestand, klaar) {
    var r = new FileReader();
    r.onload = function () {
      var i = new Image();
      i.onload = function () {
        var z = Math.min(i.width, i.height), c = document.createElement('canvas'); c.width = c.height = 240;
        c.getContext('2d').drawImage(i, (i.width - z) / 2, (i.height - z) / 2, z, z, 0, 0, 240, 240);
        klaar(c.toDataURL('image/jpeg', 0.85));
      };
      i.src = r.result;
    };
    r.readAsDataURL(bestand);
  }
  var PROFIELDIER = ['robin', 'konijn', 'vlinder', 'uil', 'zon', 'ster', 'bloem', 'boom'];
  function profielBeeld(maat) {
    if (!P.profiel) return ic('mens', maat);
    var st = P.profiel.indexOf('sticker:') === 0;
    return h('img', { class: 'profiel' + (st ? ' diertje' : ''), src: st ? A + STICKER[P.profiel.slice(8)] + '.png' : P.profiel, alt: '' });
  }
  function zetMenuknop() { var k = document.getElementById('menuknop'); if (k) zet(k, [profielBeeld(26)]); }
  var MAXFOTO = 3; // bewust weinig: alleen de bijzondere foto's, zoals in een fotoboek
  function leesFoto(bestand, klaar) {
    var r = new FileReader();
    r.onload = function () {
      var i = new Image();
      i.onload = function () {
        var k = Math.min(1, 900 / Math.max(i.width, i.height)), c = document.createElement('canvas');
        c.width = Math.round(i.width * k); c.height = Math.round(i.height * k);
        c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
        klaar(c.toDataURL('image/jpeg', 0.82));
      };
      i.src = r.result;
    };
    r.readAsDataURL(bestand);
  }
  function geldigJaar(j) { return /^(1[89]|20)[0-9]{2}$/.test(j) && +j <= new Date().getFullYear(); }
  function slaMomentOp() {
    var f = S.f, m = { id: nieuwId('n'), tekst: f.tekst.trim(), plek: f.plek.trim(), wie: Object.keys(f.wie).filter(function (k) { return f.wie[k]; }), foto: f.fotos[0] || '', meer: f.fotos.slice(1), bijschrift: f.bijschrift.trim() };
    if (f.wanneer === 'leeftijd') m.leeftijd = f.leeftijd.trim() || T.bewaar.jong;
    else if (f.wanneer === 'jaar' && geldigJaar(f.jaar)) { m.datum = f.jaar + '-07-01'; m.alleenJaar = true; }
    else if (f.wanneer === 'jaar') m.vroeger = true;
    else { m.datum = f.datum || vandaag(); m.speciaal = f.speciaal; }
    if (f.vraag) m.vraag = f.vraag;
    m.zicht = f.zicht; m.slot = f.slot && f.zicht === 'ik';
    m.titel = f.titel.trim() || (m.speciaal ? T.bewaar.specialeTitel : T.bewaar.nieuweTitel);
    m.gemaakt = Date.now(); P.momenten.push(m); daad('moment');
    var vol = !bewaar();
    if (vol) { m.foto = ''; m.meer = []; bewaar(); }
    sluitSchrijven();
    S.dagboek = true; S.sprong = ''; S.naar = m.id; S.sla = 'n';
    teken(true);
    if (vol) bericht(T.bewaar.vol);
  }

  /* ---------- Berichtje dat vanzelf vervaagt ---------- */
  var wachtBericht = '';
  function bericht(t) {
    if (P.welkom) { wachtBericht = t; return; }
    clearTimeout(klokken.bericht);
    el.bericht.textContent = '';
    el.bericht.appendChild(h('span', { role: 'status', style: 'animation:vervaag 6s ease-in-out both' }, t));
    klokken.bericht = setTimeout(function () { el.bericht.textContent = ''; }, 6200);
    tekenVast();
  }

  /* ---------- Tekenen ---------- */
  function zet(houder, kinderen, vers) {
    var stand = {};
    if (!vers) Array.prototype.forEach.call(houder.querySelectorAll('[data-rol]'), function (e) { stand[e.dataset.rol] = e.scrollTop; });
    houder.textContent = '';
    kinderen.forEach(function (k) { if (k) houder.appendChild(k); });
    if (!vers) Array.prototype.forEach.call(houder.querySelectorAll('[data-rol]'), function (e) { if (stand[e.dataset.rol]) e.scrollTop = stand[e.dataset.rol]; });
  }
  function teken(vers) {
    tekenVast();
    zet(el.onder, [S.open && laagWolk(vers), S.opgegraven && laagOpgegraven(vers)], vers);
    tekenDagboek(vers);
    zet(el.boven, [S.stap === 'kies' && laagKies(vers), S.stap === 'bewaar' && laagBewaar(vers), S.stap === 'bordje' && laagBordje(vers), S.bewerk && laagBewerk(vers), S.menu && laagMenu(vers), S.winkel && laagWinkel(vers), S.mening && laagMening(vers), S.fotoUitleg && laagFotoUitleg(vers), S.profielOpen && laagProfiel(vers), S.sticker && laagSticker(vers), S.landProef && laagLandProef(vers), S.adem && laagAdem(vers), S.pad && laagPad(vers), S.info === 'hulp' && laagHulp(vers), S.info === 'privacy' && laagPrivacy(vers), P.welkom && !S.info && laagWelkom()], vers);
  }
  function tekenVast() {
    el.muntTal.textContent = P.munten;
    el.wissel.lastChild.textContent = S.view === 'tuin' ? T.vast.lucht : T.vast.tuin;
    el.wissel.firstChild.style.transform = 'rotate(' + (S.view === 'tuin' ? 180 : 0) + 'deg)';
    el.wind.style.left = P.links ? '14px' : ''; el.wind.style.right = P.links ? '' : '14px';
    el.wind.classList.toggle('onzichtbaar', S.view !== 'lucht' || S.weer === 'storm');
    el.stormknop.style.left = P.links ? '14px' : ''; el.stormknop.style.right = P.links ? '' : '14px';
    el.stormknop.style.display = S.view === 'lucht' && S.weer === 'storm' ? '' : 'none';
    if (S.open || S.dagboek || S.menu || S.info || S.view === 'tuin') S.tip = false;
    el.tip.style.display = S.tip && !P.welkom && !el.bericht.firstChild && !S.stap && !S.open && !S.dagboek && !S.menu && !S.info ? '' : 'none';
    el.scherm.classList.toggle('groot', !!P.groot);
  }
  function kop(titel, knop, actie) {
    return h('div', { class: 'kop' }, h('h1', null, titel), h('button', { class: 'sluit', onclick: actie }, knop));
  }
  function veld(obj, sleutel, a) {
    a = a || {}; a.type = a.type || 'text'; a.value = obj[sleutel] || '';
    var na = a.na; delete a.na;
    a.oninput = function (e) { obj[sleutel] = e.target.value; if (na) na(e); };
    return h('input', a);
  }
  function tekstvak(obj, sleutel, a) {
    a = a || {}; a.oninput = function (e) { obj[sleutel] = e.target.value; };
    var t = h('textarea', a); t.value = obj[sleutel] || ''; return t;
  }
  function vink(tekst, aan, wissel) {
    var i = h('input', { type: 'checkbox', onchange: wissel }); i.checked = !!aan;
    return h('label', { class: 'vink' }, i, tekst);
  }

  /* Een wolkje geopend */
  function laagWolk(vers) {
    var o = S.open, gewoon = !o.eigen && !o.app && !o.leeg, v = S.van, beeld = o.beeld || 'wolken/wolk1';
    return h('div', { id: 'open', class: 'laag' + (vers ? ' nieuw' : ''), role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'zoom', style: v ? '--dx:' + v.dx + 'px;--dy:' + v.dy + 'px;--k:' + v.k : '' },
        h('img', { class: 'wolkje', src: A + beeld + '.png', alt: '' }),
        h('div', { class: 'vel' + (/regen|rain/.test(beeld) ? ' grijs' : '') },
          h('p', { class: 'gedachte' }, o.tekst),
          h('span', { class: 'meta' }, o.meta),
          !o.leeg && h('button', { class: 'voorlees', onclick: function () { leesVoor(o.tekst); } }, ic('luid', 24), T.wolk.leesVoor))),
      h('span', { class: 'gezegd', role: 'status' }, S.gezegd),
      gewoon && !S.melden && [
        h('div', { class: 'twee' }, T.wolk.gebaren.map(function (g) {
          return h('button', { class: 'gebaar' + (S.gebaar[o.id] === g.soort ? ' gekozen' : ''), 'aria-pressed': S.gebaar[o.id] === g.soort ? 'true' : 'false', onclick: function () {
            G.fx('tik');
            daadWeg(o.id);
            if (S.gebaar[o.id] === g.soort) { delete S.gebaar[o.id]; S.gezegd = vul(T.wolk.teruggenomen, { gebaar: g.naam }); }
            else { S.gebaar[o.id] = g.soort; S.gezegd = vul(T.wolk.verstuurd, { gebaar: g.naam }); daad(g.soort, o.id); P.daden[P.daden.length - 1].gebaar = true; }
            bewaar();
            zetTeken(o.id); teken();
          } }, h('img', { src: A + TEKEN[g.soort] + '.png', alt: '' }), h('span', null, g.naam, h('small', null, g.uitleg)));
        })),
        h('div', { class: 'twee' },
          h('button', { class: 'rond rand', onclick: function () { G.fx('blad'); sluitZacht('blaas', function () { blaasWeg(o.id); }); } }, T.wolk.wegblazen),
          h('button', { class: 'rond vol', onclick: function () { G.fx('tik'); sluitZacht('dicht'); } }, T.vast.sluiten)),
        o.id.charAt(0) !== 's' && h('button', { class: 'meld', onclick: function () { S.melden = true; teken(); } }, T.wolk.melden)
      ],
      gewoon && S.melden && h('div', { style: 'display:flex;flex-direction:column;gap:8px' },
        h('span', { class: 'gezegd', style: 'text-align:left' }, T.wolk.meldVraag),
        T.wolk.meldRedenen.map(function (r) { return h('button', { class: 'reden', onclick: function () { blaasWeg(o.id); sluitWolk(); teken(); bericht(T.wolk.gemeld); } }, r); }),
        h('button', { class: 'tekstknop', onclick: function () { S.melden = false; teken(); } }, T.vast.terug)),
      o.app && h('button', { class: 'groteknop warm', onclick: function () {
        sluitWolk();
        if (o.app === 'vraag') { beginSchrijven(''); return; }
        P.gedachten.unshift({ id: nieuwId('t'), tekst: o.tekst, datum: vandaag(), soort: vul(T.wolk.postWanneer, { soort: o.soort.toLowerCase() }) }); bewaar();
        teken(); bericht(T.wolk.haikuBewaard);
      } }, o.app === 'vraag' ? T.wolk.vraagKnop : T.wolk.haikuKnop),
      !gewoon && h('button', { class: 'rond vol', style: 'flex-shrink:0', onclick: function () { G.fx('tik'); sluitZacht('dicht'); } }, T.vast.sluiten));
  }

  /* Opgegraven uit de tuin */
  function laagOpgegraven(vers) {
    var p = S.opgegraven;
    return h('div', { id: 'gegraven', class: 'laag' + (vers ? ' nieuw' : ''), role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'vel' },
        h('img', { class: 'plantje' + (gegroeid(p) === 'zaadje' ? ' zaad' : ''), src: A + PLANT[gegroeid(p)][0] + '.png', alt: '' }),
        h('span', { class: 'etiket' }, T.tuin.opgegraven + (p.bordje ? ' · ' + p.bordje : '')),
        h('p', { class: 'gedachte', style: 'font-size:23px;line-height:32px' }, p.tekst),
        h('span', { class: 'uitleg' }, T.tuin.alleenJij),
        S.losZeker && [
          h('p', { class: 'lopend', style: 'font-weight:700', role: 'status' }, T.tuin.loslatenZeker),
          h('button', { class: 'groteknop blauw', onclick: function () {
            haalPlantWeg(p); S.opgegraven = null; S.losZeker = false; G.fx('blad');
            if (p.bron) P.momenten = P.momenten.filter(function (m) { return m.id !== p.bron; });
            laatLos(p.tekst, true); bouwTuin(); teken(); bericht(T.tuin.losgelaten);
          } }, T.tuin.loslatenJa),
          h('button', { class: 'groteknop zand', onclick: function () { S.losZeker = false; teken(); } }, T.tuin.loslatenNee)],
        !S.losZeker && [
        h('button', { class: 'groteknop water', onclick: function () { G.fx('blad'); geefWater(p); } }, h('img', { src: A + 'tuin/gieter.png', alt: '' }), h('span', null, T.tuin.water, h('small', null, T.tuin.waterUitleg))),
        h('button', { class: 'groteknop blauw', onclick: function () { S.losZeker = true; teken(); } }, T.tuin.loslaten, h('small', null, T.tuin.loslatenUitleg)),
        h('button', { class: 'groteknop zand', onclick: function () {
          haalPlantWeg(p); S.opgegraven = null;
          if (p.bron) { delete P.begraven[p.bron]; S.naar = p.bron; }
          else { var m = { id: nieuwId('u'), datum: vandaag(), titel: p.bordje || T.tuin.uitDeTuin, tekst: p.tekst }; P.momenten.push(m); S.naar = m.id; }
          bewaar(); bouwTuin(); S.sla = 'n'; openDagboek();
        } }, T.tuin.naarDagboek)]));
  }

  /* Schrijfvel, stap 1: vertellen en kiezen */
  /* Foto's kiezen bij een herinnering: hooguit drie, met één bijschrift */
  function fotoKeuze(f, id) {
    return [
        h('div', { class: 'fotorij' },
          f.fotos.map(function (u, x) {
            return h('span', { class: 'duim' }, h('img', { src: u, alt: vul(T.bewaar.fotoAlt, { n: x + 1 }) }),
              h('button', { 'aria-label': vul(T.bewaar.fotoWeg, { n: x + 1 }), onclick: function () { f.fotos.splice(x, 1); teken(); } }, '×'));
          }),
          f.fotos.length < MAXFOTO && h('label', { class: 'fotoknop' }, ic('foto', 24), f.fotos.length ? T.bewaar.nogFoto : T.bewaar.foto,
            h('input', { type: 'file', accept: 'image/*', multiple: true, class: 'verborgen', onchange: function (e) {
              var gekozen = [].slice.call(e.target.files || [], 0, MAXFOTO - f.fotos.length), klaar = [], open = gekozen.length; // in de volgorde waarin je ze koos
              gekozen.forEach(function (b, x) { leesFoto(b, function (u) { klaar[x] = u; if (--open === 0) { klaar.forEach(function (k) { if (f.fotos.length < MAXFOTO) f.fotos.push(k); }); teken(); } }); });
            } }))),
        f.fotos.length === MAXFOTO && h('span', { class: 'klein' }, T.bewaar.fotoMax),
        f.fotos.length > 0 && [
          h('label', { class: 'veld', for: id }, f.fotos.length > 1 ? T.bewaar.watOpFotos : T.bewaar.watOpFoto),
          veld(f, 'bijschrift', { id: id, placeholder: T.bewaar.watOpFotoPlek })]];
  }
  function laagKies(vers) {
    var f = S.f;
    return h('div', { class: 'laag schuif' + (vers ? ' nieuw' : ''), role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'vel', 'data-rol': 'kies' },
        h('div', { class: 'kop' },
          h('label', { class: 'titel', style: 'font-size:24px', for: 'schrijfveld' }, f.alleen === 'plekje' ? T.schrijf.titelPlekje : f.alleen === 'dagboek' ? T.schrijf.titelDagboek : T.schrijf.titel),
          h('button', { class: 'mic' + (S.spreekt ? ' loopt' : ''), 'aria-label': T.schrijf.spreken, 'aria-pressed': S.spreekt ? 'true' : 'false', onclick: function () { if (S.spreekt) spreekStop(); else spreekStart(); teken(); } }, ic('mic', 26))),
        S.spreekt && h('div', { class: 'opname', role: 'status' }, h('i'), T.schrijf.opname),
        f.vraag && h('span', { class: 'serif', style: 'font-size:20px;line-height:28px;font-weight:600;color:var(--warm)' }, f.vraag),
        tekstvak(f, 'tekst', { id: 'schrijfveld', placeholder: T.schrijf.plek, style: 'height:112px' }),
        f.alleen === 'dagboek' && !f.vraag && h('button', { class: 'tekstknop', style: 'align-self:flex-start;font-size:16px', onclick: function () { sluitSchrijven(); S.dagboek = true; S.sprong = 'vragen'; teken(true); } }, T.vragen.hulp),
        S.fout && h('span', { class: 'uitleg', role: 'status' }, S.fout),
        !f.alleen && h('span', { class: 'veld', style: 'font-size:16px;font-weight:700' }, T.schrijf.watDoen),
        S.weer === 'storm' && !f.alleen && h('button', { class: 'groteknop donker', onclick: function () {
          G.fx('donder'); sluitSchrijven(); teken();
          el.zap.style.animation = 'none'; void el.zap.offsetWidth; el.zap.style.animation = 'zap .9s ease-out both';
          bericht(T.weer.weg);
        } }, T.schrijf.wegflitsen, h('small', null, T.schrijf.wegflitsenUitleg)),
        f.alleen !== 'plekje' && h('button', { class: 'groteknop warm', onclick: function () { if (!heeftTekst()) return; spreekStop(); G.fx('tik'); S.stap = 'bewaar'; S.fout = ''; teken(true); } }, T.schrijf.naarDagboek),
        !f.alleen && h('button', { class: 'groteknop blauw', onclick: function () {
          if (!heeftTekst()) return;
          var tekst = f.tekst.trim();
          if (f.ook) P.gedachten.unshift({ id: nieuwId('t'), tekst: tekst, datum: vandaag() });
          G.fx('tik'); sluitSchrijven(); laatLos(tekst, false); teken();
        } }, T.schrijf.naarWolk),
        !f.alleen && vink(T.schrijf.ookBewaren, f.ook, function (e) { f.ook = e.target.checked; }),
        f.alleen !== 'dagboek' && h('button', { class: 'groteknop groen', onclick: function () { if (!heeftTekst()) return; spreekStop(); S.wacht = { tekst: f.tekst.trim() }; S.stap = 'bordje'; S.fout = ''; teken(true); } }, T.schrijf.naarTuin),
        h('button', { class: 'tekstknop', onclick: function () { sluitSchrijven(); teken(); } }, T.vast.annuleren)));
  }

  /* Schrijfvel, stap 2: bewaren in het dagboek */
  function laagBewaar(vers) {
    var f = S.f;
    return h('div', { class: 'laag schuif' + (vers ? ' nieuw' : ''), role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'vel', 'data-rol': 'bewaar' },
        h('span', { class: 'titel', style: 'font-size:24px' }, T.bewaar.titel),
        h('div', { class: 'twee' },
          h('button', { class: 'keuze' + (f.wanneer === 'dag' ? ' gekozen' : ''), onclick: function () { f.wanneer = 'dag'; teken(); } }, T.bewaar.weetDag),
          h('button', { class: 'keuze' + (f.wanneer === 'jaar' ? ' gekozen' : ''), onclick: function () { f.wanneer = 'jaar'; teken(); } }, T.bewaar.weetJaar),
          h('button', { class: 'keuze' + (f.wanneer === 'leeftijd' ? ' gekozen' : ''), style: 'grid-column:1/-1', onclick: function () { f.wanneer = 'leeftijd'; teken(); } }, T.bewaar.leeftijd)),
        f.wanneer === 'jaar' && [
          h('label', { class: 'veld', for: 'mwelkjaar' }, T.bewaar.welkJaar),
          veld(f, 'jaar', { id: 'mwelkjaar', inputMode: 'numeric', maxLength: 4, placeholder: T.bewaar.welkJaarPlek, na: function (e) { f.jaar = e.target.value = e.target.value.replace(/[^0-9]/g, ''); } }),
          h('span', { class: 'klein' }, T.bewaar.welkJaarUitleg)],
        f.wanneer === 'dag' && [
          h('label', { class: 'veld', for: 'mdatum' }, T.bewaar.datum),
          veld(f, 'datum', { id: 'mdatum', type: 'date' }),
          vink(T.bewaar.speciaal, f.speciaal, function (e) { f.speciaal = e.target.checked; })],
        f.wanneer === 'leeftijd' && [
          h('label', { class: 'veld', for: 'mleeftijd' }, T.bewaar.hoeOud),
          veld(f, 'leeftijd', { id: 'mleeftijd', placeholder: T.bewaar.hoeOudPlek }),
          h('label', { class: 'veld', for: 'mjaar' }, T.bewaar.geboren),
          veld(P, 'geboorte', { id: 'mjaar', inputMode: 'numeric', maxLength: 4, placeholder: T.bewaar.geborenPlek, na: function (e) { P.geboorte = e.target.value = e.target.value.replace(/[^0-9]/g, ''); bewaar(); } })],
        h('label', { class: 'veld', for: 'mtitel' }, T.bewaar.naam),
        veld(f, 'titel', { id: 'mtitel', placeholder: T.bewaar.naamPlek }),
        h('label', { class: 'veld', for: 'mplek' }, T.bewaar.waar),
        veld(f, 'plek', { id: 'mplek', placeholder: T.bewaar.waarPlek }),
        P.mensen.length > 0 && [
          h('span', { class: 'veld', style: 'font-size:16px;font-weight:700' }, T.bewaar.wie),
          h('div', { class: 'wrap' }, P.mensen.map(function (m) {
            return h('button', { class: 'pil zand' + (f.wie[m.id] ? ' gekozen' : ''), 'aria-pressed': f.wie[m.id] ? 'true' : 'false', onclick: function () { f.wie[m.id] = !f.wie[m.id]; teken(); } }, m.naam);
          }))],
        fotoKeuze(f, 'mbij'),
        zichtKeuze(f),
        h('button', { class: 'groteknop warm', onclick: function () { G.fx('tik'); slaMomentOp(); } }, T.bewaar.knop),
        h('button', { class: 'tekstknop', onclick: function () { S.stap = 'kies'; teken(true); } }, T.vast.terug)));
  }

  /* Wie mag dit zien? Alleen ik (met of zonder pincode), of vrienden. Openbaar delen hoort bij de wolkjes, niet bij het dagboek */
  function zichtKeuze(f) {
    return [
      h('span', { class: 'veld', style: 'font-size:16px;font-weight:700' }, T.zicht.vraag),
      h('div', { class: 'twee' }, ['ik', 'vrienden'].map(function (k) {
        return h('button', { class: 'keuze' + (f.zicht === k ? ' gekozen' : ''), 'aria-pressed': f.zicht === k ? 'true' : 'false', onclick: function () { f.zicht = k; teken(); } }, T.zicht.kort[k]);
      })),
      h('span', { class: 'klein', style: 'font-size:15px;line-height:21px' }, T.zicht.uitleg[f.zicht]),
      f.zicht === 'ik' && vink(T.zicht.afschermen, f.slot, function (e) {
        if (e.target.checked && !P.pin) { S.pad = 'kies'; S.padVoor = f; S.padIn = ''; S.padMelding = ''; teken(true); return; }
        f.slot = e.target.checked;
      })];
  }
  /* Pincode kiezen of invoeren */
  function laagPad(vers) {
    var kies = S.pad === 'kies', dicht = function () { S.pad = ''; S.padIn = ''; S.padMelding = ''; S.padVoor = null; };
    if (S.pad === 'vergeten') return h('div', { id: 'pad', class: 'laag' + (vers ? ' blad nieuw' : ' blad'), role: 'dialog', 'aria-modal': 'true' },
      h('span', { class: 'titel', style: 'font-size:25px;line-height:34px;text-align:center' }, T.slot.vergetenTitel),
      h('span', { class: 'uitleg', style: 'text-align:center' }, T.slot.vergetenUitleg),
      h('span', { class: 'uitleg', role: 'status', style: 'text-align:center' }, S.padMelding),
      S.padMelding
        ? h('button', { class: 'groteknop warm', style: 'padding:0 24px', onclick: function () { S.pad = 'kies'; S.padVoor = null; S.padIn = ''; S.padMelding = T.slot.nieuw; teken(true); } }, T.slot.vergetenKies)
        : h('button', { class: 'groteknop warm', style: 'padding:0 24px', onclick: function () { S.padMelding = T.slot.vergetenDemo; teken(); } }, T.slot.vergetenStuur),
      h('button', { class: 'tekstknop', style: 'margin-top:auto;font-size:17px', onclick: function () { dicht(); teken(); } }, T.vast.annuleren));
    return h('div', { id: 'pad', class: 'laag' + (vers ? ' blad nieuw' : ' blad'), role: 'dialog', 'aria-modal': 'true' },
      h('span', { class: 'titel', style: 'font-size:25px;line-height:34px;text-align:center' }, kies ? T.slot.kies : T.slot.voer),
      h('span', { class: 'stippen', role: 'status', 'aria-label': vul(T.slot.ingevoerd, { n: S.padIn.length }) }, [0, 1, 2, 3].map(function (i) { return i < S.padIn.length ? '●' : '○'; }).join('')),
      h('span', { class: 'uitleg', role: 'status', style: 'min-height:46px;text-align:center' }, S.padMelding),
      h('div', { class: 'toetsen' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'wis'].map(function (k) {
        if (k === '') return h('span');
        return h('button', { 'aria-label': k === 'wis' ? T.slot.wissen : vul(T.slot.cijfer, { n: k }), onclick: function () {
          G.fx('tik');
          if (k === 'wis') { S.padIn = S.padIn.slice(0, -1); teken(); return; }
          var v = S.padIn + k;
          if (v.length < 4) S.padIn = v;
          else if (kies) { P.pin = v; bewaar(); if (S.padVoor) S.padVoor.slot = true; else bericht(T.slot.gewijzigd); dicht(); }
          else if (v === P.pin) { S.ontgrendeld = true; dicht(); }
          else { S.padIn = ''; S.padMelding = T.slot.fout; }
          teken();
        } }, k === 'wis' ? '←' : k);
      })),
      !kies && h('button', { class: 'tekstknop', style: 'margin-top:auto;font-size:17px', onclick: function () { S.pad = 'vergeten'; S.padIn = ''; S.padMelding = ''; teken(true); } }, T.slot.vergeten),
      h('button', { class: 'tekstknop', style: (kies ? 'margin-top:auto;' : '') + 'font-size:17px', onclick: function () { dicht(); teken(); } }, T.vast.annuleren));
  }

  /* Een plekje geven: wil je er een bordje bij? */
  function laagBordje(vers) {
    var klaar = function (bordje) { var w = S.wacht; sluitSchrijven(); geefPlekje(w.tekst, bordje, w.bron); teken(); };
    return h('div', { class: 'laag schuif' + (vers ? ' nieuw' : ''), role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'vel' },
        h('span', { class: 'titel', style: 'font-size:24px' }, T.bordje.titel),
        h('span', { class: 'uitleg' }, T.bordje.uitleg),
        T.bordje.keuzes.map(function (b) { return h('button', { class: 'groteknop groen', style: 'min-height:52px;font-size:17px', onclick: function () { klaar(b); } }, b); }),
        h('button', { class: 'groteknop licht', style: 'min-height:52px;font-size:17px', onclick: function () { klaar(''); } }, T.bordje.geen),
        h('button', { class: 'tekstknop', onclick: function () { if (S.f) { S.stap = 'kies'; S.wacht = null; teken(true); } else { sluitSchrijven(); teken(); } } }, S.f ? T.vast.terug : T.vast.annuleren)));
  }

  /* Dagboek */
  /* Hoofdstukbladen: een rustig tussenblad waar een nieuwe tijd van je leven begint */
  function hoofdstukVan(m) {
    var jaar = parseInt(P.geboorte, 10), heeftJaar = jaar > 1880 && jaar < 2030, n = m.leeftijd ? m.y - (heeftJaar ? jaar : 0) : heeftJaar ? m.y - jaar : 99;
    if (m.vroeger) return T.hoofdstuk.vroeger;
    if (n < 12) return T.hoofdstuk.kind;
    if (n < 20) return T.hoofdstuk.jeugd;
    if (m.leeftijd && !heeftJaar) return T.hoofdstuk.later;
    var tien = Math.floor(m.y / 10) * 10;
    return vul(T.hoofdstuk.jaren, { tien: tien >= 1900 && tien < 2000 ? tien - 1900 : tien }); // 'De jaren 80', 'De jaren 2010'
  }
  function metHoofdstukken(lijst) {
    var uit = [], vorig = '', nr = 0, aantal = {};
    lijst.forEach(function (m) { var hfd = hoofdstukVan(m); aantal[hfd] = (aantal[hfd] || 0) + 1; });
    lijst.forEach(function (m) {
      var hfd = hoofdstukVan(m);
      if (hfd !== vorig) { if (aantal[hfd] > 1) uit.push({ id: 'hfd-' + hfd, hoofdstuk: hfd }); vorig = hfd; } // een tussenblad alleen bij twee of meer herinneringen
      m.nr = ++nr; uit.push(m);
    });
    return uit;
  }
  function seizoen(m) {
    if (!m.datum || m.leeftijd || m.alleenJaar) return '';
    var mnd = new Date(m.datum + 'T12:00:00').getMonth();
    return mnd < 2 || mnd === 11 ? 'winter' : mnd < 5 ? 'lente' : mnd < 8 ? 'zomer' : 'herfst';
  }
  var RANDJE = {
    winter: '<g stroke="#9FB6CC" stroke-width="2.2" stroke-linecap="round" fill="none"><g id="vl"><path d="M0-22V22M-6-16l6 6 6-6M-6 16l6-6 6 6"/></g><use href="#vl" transform="rotate(60)"/><use href="#vl" transform="rotate(120)"/></g>',
    lente: '<path d="M-26 24C-10 14 6 4 24-22" stroke="#9C8468" stroke-width="2.4" fill="none" stroke-linecap="round"/><g fill="#EBBFC4"><circle cx="-12" cy="12" r="6"/><circle cx="4" cy="-2" r="7"/><circle cx="18" cy="-16" r="5.5"/><circle cx="-2" cy="14" r="4"/></g><g fill="#F6E3A4"><circle cx="-12" cy="12" r="2"/><circle cx="4" cy="-2" r="2.3"/><circle cx="18" cy="-16" r="1.8"/></g><path d="M10 6c8-1 12 3 13 9-7 1-12-2-13-9z" fill="#A9C49A"/>',
    zomer: '<path d="M0 26V-2" stroke="#8FB07F" stroke-width="2.4" stroke-linecap="round"/><path d="M0 14c-9-1-13-6-13-12 8 0 13 5 13 12z" fill="#A9C49A"/><g fill="#F3D27A"><ellipse cx="0" cy="-22" rx="5" ry="9"/><ellipse cx="0" cy="-22" rx="5" ry="9" transform="rotate(60 0 -10)"/><ellipse cx="0" cy="-22" rx="5" ry="9" transform="rotate(120 0 -10)"/><ellipse cx="0" cy="-22" rx="5" ry="9" transform="rotate(180 0 -10)"/><ellipse cx="0" cy="-22" rx="5" ry="9" transform="rotate(240 0 -10)"/><ellipse cx="0" cy="-22" rx="5" ry="9" transform="rotate(300 0 -10)"/></g><circle cx="0" cy="-10" r="5.5" fill="#D9A15A"/>',
    herfst: '<g transform="rotate(-24)"><path d="M0-26C16-14 18 8 0 24-18 8-16-14 0-26z" fill="#DDA263"/><path d="M0-20V30M0-8l8-7M0 2l-9-7M0 12l8-6" stroke="#B5743F" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>'
  };
  function randje(m) {
    var sz = seizoen(m); if (!sz) return null;
    var e = h('span', { class: 'randje', 'aria-hidden': 'true' });
    e.innerHTML = '<svg viewBox="-32 -32 64 64" width="64" height="64">' + RANDJE[sz] + '</svg>';
    return e;
  }
  /* Het leeslint: ligt op één bladzijde; daar gaat het dagboek de volgende keer open */
  function leeslint(m) {
    var hier = P.lint === m.id;
    return h('button', { class: 'leeslint' + (hier ? ' hier' : ''), 'aria-pressed': hier ? 'true' : 'false', 'aria-label': hier ? T.lint.hier : T.lint.leg, title: hier ? T.lint.hier : T.lint.leg,
      onclick: function () { G.fx('blad'); P.lint = hier ? '' : m.id; bewaar(); bericht(hier ? T.lint.weg : T.lint.gelegd); teken(); } }, h('i'));
  }
  function tekenDagboek(vers) {
    var d = el.dagboek;
    d.classList.toggle('open', S.dagboek);
    d.setAttribute('aria-hidden', S.dagboek ? 'false' : 'true');
    if (!S.dagboek) { if (!d.dataset.dicht) { d.dataset.dicht = '1'; setTimeout(function () { if (!S.dagboek) d.textContent = ''; }, 700); } return; }
    d.dataset.dicht = '';
    d.dataset.papier = P.stijl.papier; d.dataset.letter = P.stijl.letter; d.dataset.lijst = P.stijl.lijst; d.dataset.omslag = P.stijl.omslag;
    if (S.omslag) {
      zet(d, [h('button', { class: 'kaal omslag', 'aria-label': T.omslag.open, onclick: function () { G.fx('blad'); S.omslag = false; S.sla = 'n'; teken(); } },
        h('span', { class: 'kader' },
          h('img', { src: A + 'wolken/wolk1.png', alt: '' }),
          h('b', null, T.dagboek.titel),
          h('span', null, P.naam ? vul(T.omslag.van, { naam: P.naam }) : T.omslag.zonderNaam)),
        h('small', null, T.omslag.tik))], vers);
      return;
    }
    var echte = momenten(), lijst = metHoofdstukken(echte), n = lijst.length, i = S.blz;
    if (S.naar) { var gevonden = -1; lijst.forEach(function (m, x) { if (m.id === S.naar) gevonden = x; }); if (gevonden >= 0) i = gevonden; S.naar = ''; }
    i = S.blz = Math.max(0, Math.min(n - 1, i));
    var m = lijst[i], sla = S.sla; S.sla = '';
    var raak = 0;
    zet(d, [
      h('div', { class: 'rug' }),
      h('div', { class: 'kop' },
        h('h1', null, T.dagboek.titel, m && !m.hoofdstuk ? h('small', null, vul(T.dagboek.teller, { nu: m.nr, alle: echte.length })) : null),
        h('div', { style: 'display:flex;gap:8px' },
          h('button', { class: 'lint', onclick: function () { S.sprong = 'inhoud'; teken(true); } }, h('span', { 'aria-hidden': 'true', style: 'width:14px;height:20px;background:var(--warm);clip-path:polygon(0 0,100% 0,100% 100%,50% 76%,0 100%)' }), T.dagboek.inhoud),
          h('button', { class: 'sluit', onclick: sluitDagboek }, T.vast.sluiten))),
      h('div', { class: 'leesvlak', 'data-rol': 'blz',
        ontouchstart: function (e) { raak = e.touches[0].clientX; },
        ontouchend: function (e) { var dx = e.changedTouches[0].clientX - raak; if (dx < -45 && i < n - 1) slaOm(i + 1, 'n'); else if (dx > 45 && i > 0) slaOm(i - 1, 'p'); } },
        !m ? h('p', { class: 'leegboek' }, T.dagboek.leeg) : m.hoofdstuk
          ? h('div', { class: 'bladzijde tussenblad' + (sla ? ' ' + sla : '') }, h('img', { src: A + 'tuin/sprietje.png', alt: '' }), h('h2', null, m.hoofdstuk), h('i', { 'aria-hidden': 'true' }))
          : bladzijde(m, sla)),
      P.laatstWeg && P.weg[P.laatstWeg] && h('button', { class: 'pil zand', style: 'align-self:flex-start;flex-shrink:0', onclick: function () { G.fx('blad'); S.naar = P.laatstWeg; delete P.weg[P.laatstWeg]; P.laatstWeg = ''; bewaar(); S.sla = 'n'; teken(); } }, T.dagboek.terughalen),
      h('div', { class: 'blader' },
        h('button', { class: 'zij' + (i > 0 ? '' : ' dof'), 'aria-disabled': i > 0 ? 'false' : 'true', 'aria-label': T.dagboek.vorige, onclick: function () { if (i > 0) slaOm(i - 1, 'p'); } }, ic('links', 26, 2.4)),
        h('button', { class: 'plus', 'aria-label': T.dagboek.nieuw, onclick: function () { beginSchrijven('dagboek'); } }, ic('plus', 30, 2.2)),
        h('button', { class: 'zij' + (i < n - 1 ? '' : ' dof'), 'aria-disabled': i < n - 1 ? 'false' : 'true', 'aria-label': T.dagboek.volgende, onclick: function () { if (i < n - 1) slaOm(i + 1, 'n'); } }, ic('rechts', 26, 2.4))),
      S.sprong === 'inhoud' && sprongInhoud(lijst, i, vers),
      S.sprong === 'tijdlijn' && sprongTijdlijn(lijst, i),
      S.sprong === 'vragen' && sprongVragen(),
      S.sprong === 'terugblik' && sprongTerugblik(lijst, i),
      S.sprong === 'gedachten' && sprongGedachten(),
      S.sprong === 'mensen' && sprongMensen(),
      S.sprong === 'persoon' && sprongPersoon(lijst),
      S.sprong === 'persoonform' && sprongPersoonForm(),
      S.sprong === 'afdruk' && sprongAfdruk(),
      S.sprong === 'delen' && sprongDelen()
    ], vers || !!sla);
    // Vooruit bladeren: het vel dat je omslaat draait weg over de nieuwe bladzijde
    var blz = sla === 'n' && d.querySelector('.bladzijde');
    if (blz) blz.appendChild(h('span', { class: 'omvel', 'aria-hidden': 'true' }));
  }
  /* Welk sjabloon past bij deze bladzijde? De app kiest zelf; bij Wijzigen kun je het omzetten. */
  function vormVan(m) {
    var kan = { verhaal: true, speciaal: true, brief: true, fotogroot: !!m.foto, plakboek: !!m.foto };
    if (m.vorm && kan[m.vorm]) return m.vorm;
    if (m.toen || m.speciaal) return 'speciaal';
    if (m.inkomend || P.delen[m.id]) return 'brief';
    if (m.foto) return m.bijschrift ? 'plakboek' : 'fotogroot';
    return 'verhaal';
  }
  function bladzijde(m, sla) {
    var leeg = m.toen && !m.tekst, vorm = vormVan(m);
    var mensen = (m.wie || []).map(function (id) { return P.mensen.filter(function (p) { return p.id === id; })[0]; }).filter(Boolean);
    if (m.dicht) return h('div', { class: 'bladzijde vorm-verhaal' + (sla ? ' ' + sla : '') },
      h('span', { class: 'etiket' }, m.kaal || m.label),
      h('div', { class: 'dicht' }, ic('slot', 56, 1.8),
        h('span', { class: 'serif', style: 'font-size:22px;line-height:31px;font-weight:600' }, T.slot.kop),
        h('span', { class: 'uitleg' }, T.slot.uitleg),
        h('button', { class: 'groteknop warm', style: 'padding:0 24px', onclick: function () { S.pad = 'open'; S.padIn = ''; S.padMelding = T.slot.demo; teken(true); } }, T.slot.open)));
    var deel = P.delen[m.id], met = deel && P.mensen.filter(function (p) { return p.id === deel.naar; })[0], ink = m.inkomend ? P.inkomend : null;
    var dag = m.datum && !m.leeftijd && !m.alleenJaar ? new Date(m.datum + 'T12:00:00') : null;
    var meer = (m.meer || []).filter(Boolean);
    var plaatje = m.foto && (vorm === 'plakboek'
      ? [h('div', { class: 'plak' }, h('img', { src: m.foto, alt: T.dagboek.fotoAlt }), m.bijschrift && h('span', null, m.bijschrift)),
        meer.length > 0 && h('div', { class: 'plakrij' }, meer.map(function (u) { return h('div', { class: 'plak klein' }, h('img', { src: u, alt: T.dagboek.fotoAlt })); }))]
      : [h('img', { class: 'foto', src: m.foto, alt: T.dagboek.fotoAlt }), m.bijschrift && h('span', { class: 'bijschrift' }, m.bijschrift),
        meer.length > 0 && h('div', { class: 'fotos n' + meer.length }, meer.map(function (u) { return h('img', { src: u, alt: T.dagboek.fotoAlt }); }))]);
    var verhaal = leeg ? [
      h('span', { class: 'serif', style: 'margin-top:10px;font-size:22px;line-height:31px;font-weight:600' }, T.dagboek.waarWasJij),
      h('button', { class: 'groteknop warm', style: 'align-self:flex-start;padding:0 22px', onclick: function () { beginBewerk(m); } }, T.dagboek.vertel)
    ] : vorm === 'brief'
      ? h('div', { class: 'blok briefje' }, h('b', null, m.inkomend ? vul(T.sjabloon.van, { naam: m.inkomend }) : T.sjabloon.vanMij), h('span', { class: 'verhaal' }, m.tekst))
      : h('span', { class: 'verhaal' }, m.tekst);
    return h('div', { class: 'bladzijde vorm-' + vorm + (sla ? ' ' + sla : '') },
      leeslint(m), P.stijl.randje === 'aan' && randje(m),
      vorm === 'speciaal' && dag
        ? h('div', { class: 'knipsel' }, h('b', null, String(dag.getDate())), h('span', null, dag.toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' })), h('small', null, m.toen ? T.sjabloon.waarWasJe : T.sjabloon.speciaal))
        : h('span', { class: 'etiket' }, m.label),
      m.plek && h('span', { class: 'plek' }, ic('plek', 18, 2.2), m.plek),
      h('h2', null, m.titel),
      m.vraag && !leeg && h('span', { class: 'vraagregel' }, m.vraag),
      m.steun && h('span', { class: 'bijschrift' }, m.steun),
      vorm === 'fotogroot' && plaatje, // de foto ingelijst onder de titel, het verhaal eronder
      verhaal,
      vorm !== 'fotogroot' && plaatje,
      h('span', { class: 'klein', style: 'font-size:15px;font-weight:700;display:flex;align-items:center;gap:6px' }, m.slot ? ic('slot', 16, 2.2) : m.inkomend ? h('img', { class: 'vanwie', src: A + STICKER[m.profiel || 'vlinder'] + '.png', alt: '' }) : null, m.slot ? T.zicht.labelSlot : m.inkomend ? vul(T.zicht.labelGedeeld, { naam: m.inkomend }) : T.zicht.label[m.zicht] || T.zicht.label.ik),
      met && deel.staat === 'wacht' && h('div', { class: 'blok' }, h('span', { class: 'lopend', style: 'font-size:16px;line-height:22px' }, vul(T.delen.wacht, { naam: met.naam }))),
      met && deel.staat === 'ok' && h('div', { class: 'blok' }, h('b', null, vul(T.delen.aanvulling, { naam: met.naam })), h('span', { class: 'serif' }, deel.tekst),
        deel.foto && h('img', { class: 'deelfoto', src: deel.foto, alt: vul(T.delen.fotoVan, { naam: met.naam }) })),
      met && h('button', { class: 'meld', style: 'align-self:flex-start;padding:0', onclick: function () { delete P.delen[m.id]; bewaar(); teken(); } }, T.delen.stoppen),
      ink && ink.staat === 'vraag' && h('div', { class: 'blok' },
        h('span', { style: 'font-size:17px;line-height:24px;font-weight:700;color:var(--lei-donker)' }, vul(T.delen.wil, { naam: m.inkomend })),
        h('div', { class: 'twee' },
          h('button', { class: 'groteknop warm', style: 'min-height:52px;font-size:17px', onclick: function () { P.inkomend = { staat: 'ok', mijn: '' }; bewaar(); bouwTuin(); teken(); } }, T.delen.accepteren),
          h('button', { class: 'groteknop licht', style: 'min-height:52px;font-size:17px', onclick: function () { P.inkomend = { staat: 'nee', mijn: '' }; bewaar(); bouwTuin(); S.sla = 'n'; teken(); } }, T.delen.nietNu))),
      ink && ink.staat === 'ok' && !ink.mijn && h('div', { class: 'blok' },
        h('label', { class: 'veld', for: 'mijndeel' }, T.delen.hoeJij),
        tekstvak(S, 'inDeel', { id: 'mijndeel', style: 'height:96px;font-size:17px' }),
        h('div', { class: 'fotorij' },
          S.inFoto && h('span', { class: 'duim' }, h('img', { src: S.inFoto, alt: T.delen.jouwFoto }), h('button', { 'aria-label': T.delen.fotoWeg, onclick: function () { S.inFoto = ''; teken(); } }, '×')),
          !S.inFoto && h('label', { class: 'fotoknop' }, ic('foto', 24), T.delen.eenFoto,
            h('input', { type: 'file', accept: 'image/*', class: 'verborgen', onchange: function (e) { var b = e.target.files && e.target.files[0]; if (b) leesFoto(b, function (u) { S.inFoto = u; teken(); }); } }))),
        h('button', { class: 'groteknop warm', style: 'min-height:52px;font-size:17px', onclick: function () { if (!S.inDeel.trim()) return; P.inkomend.mijn = S.inDeel.trim(); P.inkomend.foto = S.inFoto || ''; S.inDeel = ''; S.inFoto = ''; if (!bewaar()) { P.inkomend.foto = ''; bewaar(); bericht(T.bewaar.vol); } teken(); } }, T.delen.toevoegen)),
      ink && ink.mijn && h('div', { class: 'blok' },
        h('b', null, T.delen.jouwDeel), h('span', { class: 'serif' }, ink.mijn),
        ink.foto && h('img', { class: 'deelfoto', src: ink.foto, alt: T.delen.jouwFoto }),
        h('button', { class: 'pil', style: 'align-self:flex-start;min-height:44px;font-size:15px;border-color:#8A2A25;color:#8A2A25', onclick: function () { P.inkomend.mijn = ''; P.inkomend.foto = ''; bewaar(); teken(); } }, T.delen.verwijder),
        h('span', { class: 'klein' }, vul(T.delen.blijft, { naam: m.inkomend }))),
      mensen.length > 0 && h('div', { class: 'wrap' }, h('span', { class: 'klein', style: 'font-size:15px;font-weight:700' }, T.dagboek.met),
        mensen.map(function (p) { return h('button', { class: 'pil zand', style: 'min-height:44px', onclick: function () { S.persoon = p.id; S.sprong = 'persoon'; teken(true); } }, p.naam); })),
      !leeg && !m.inkomend && h('div', { class: 'wrap', style: 'margin-top:6px' }, !S.meer
        ? h('button', { class: 'pil', 'aria-expanded': 'false', onclick: function () { G.fx('tik'); S.meer = true; teken(); } }, T.dagboek.meer) : [
        h('button', { class: 'pil tuinpil', onclick: function () { S.wacht = { tekst: m.titel + '. ' + m.tekst, bron: m.id }; S.stap = 'bordje'; teken(true); } }, ic('kiem', 22), T.dagboek.plekje),
        h('button', { class: 'pil', onclick: function () { beginBewerk(m); } }, T.dagboek.wijzigen),
        m.vraag && h('button', { class: 'pil', onclick: function () { S.meer = false; beginSchrijven('dagboek'); S.f.vraag = m.vraag; S.f.titel = m.titel; S.f.wanneer = 'jaar'; teken(true); } }, T.vragen.nogIets),
        h('button', { class: 'pil', onclick: function () { S.deelId = m.id; S.sprong = 'delen'; teken(true); } }, T.delen.knop),
        h('button', { class: 'pil', onclick: function () { S.sticker = m.id; teken(true); } }, T.winkel.plak)]),
      (P.stickers[m.id] || []).length > 0 && h('div', { class: 'stickers' }, P.stickers[m.id].map(function (k, x) {
        return h('button', { class: 'plakker', 'aria-label': vul(T.winkel.stickerWeg, { naam: T.winkel.stickerNaam[k] }), style: 'rotate:' + [-6, 4, -3, 7, -5, 3][x % 6] + 'deg', onclick: function () { G.fx('tik'); P.stickers[m.id].splice(x, 1); bewaar(); teken(); } }, h('img', { src: A + STICKER[k] + '.png', alt: '' }));
      })));
  }
  function sprongInhoud(lijst, i, vers) {
    var veel = lijst.filter(function (m) { return !m.hoofdstuk; }).length > 12;
    var tegel = function (naam, beeld, actie) { return h('button', { class: 'tegelknop', onclick: actie }, h('img', { src: A + beeld + '.png', alt: '' }), h('span', null, naam)); };
    return h('div', { class: 'laag blad sprong inhoud', 'data-rol': 'inhoud', style: 'gap:10px' },
      kop(T.dagboek.inhoud, T.vast.terug, function () { S.sprong = ''; teken(); }),
      (P.naam || P.profiel) && h('div', { class: 'vanwierij' }, h('span', { class: 'profielrond klein', 'aria-hidden': 'true' }, profielBeeld(22)), h('span', null, P.naam ? vul(T.dagboek.dagboekVan, { naam: P.naam }) : T.dagboek.dagboekVanMij)),
      h('div', { class: 'tegels' },
        tegel(T.inhoud.herinneringen, 'tuin/dagboek-open', function () { S.sprong = ''; teken(); }),
        tegel(T.inhoud.gedachten, 'wolken/wolk1', function () { S.sprong = 'gedachten'; teken(true); }),
        tegel(T.inhoud.mensen, 'tuin/vogels', function () { S.sprong = 'mensen'; teken(true); }),
        tegel(T.inhoud.tijdlijn, 'tuin/boom', function () { S.sprong = 'tijdlijn'; teken(true); }),
        tegel(T.vragen.tegel, 'tuin/sprietje', function () { S.sprong = 'vragen'; teken(true); }),
        tegel(T.terug.titel, 'weer/regenboog', function () { S.sprong = 'terugblik'; teken(true); })),
      h('span', { class: 'kopje', style: 'margin-top:12px' }, T.inhoud.alle),
      veel ? inhoudVeel(lijst, i) : lijst.map(function (m, x) { return m.hoofdstuk ? h('span', { class: 'tussenkop' }, m.hoofdstuk) : h('button', { class: 'inhoudregel' + (m.id === P.lint ? ' hier' : ''), onclick: function () { slaOm(x, x >= i ? 'n' : 'p'); } }, h('span', null, m.id === P.lint ? h('span', { class: 'lintje', role: 'img', 'aria-label': T.lint.inhoud }) : null, m.kop), h('small', null, m.wanneer)); }),
      h('button', { class: 'groteknop warm', style: 'margin-top:14px;min-height:60px;display:flex;align-items:center;justify-content:center;gap:10px', onclick: function () { S.sprong = 'afdruk'; S.afdrukBericht = ''; teken(true); } }, ic('print', 24), T.inhoud.afdrukken));
  }
  /* Een vol dagboek: de hoofdstukken zijn ingeklapt (alleen dat van je leeslint of je bladzijde staat open), met een zoekveld erboven.
     Zoeken en open- en dichtklappen gaan zonder alles opnieuw te tekenen, zodat het zoekveld zijn plek houdt. */
  function klapLijst(groepen, open, sleutel, zoekTekst, rijKlas) {
    var niets = h('span', { class: 'uitleg', style: 'display:none', role: 'status' }, T.inhoud.zoekNiets);
    var doos = h('div', { class: 'hfdlijst' }, groepen.map(function (g) {
      var groep = h('div', { class: 'hfdgroep' + (g.naam === open ? '' : ' toe') },
        h('button', { class: 'hfdknop', 'aria-expanded': g.naam === open ? 'true' : 'false', onclick: function (e) {
          var toe = groep.classList.toggle('toe'); e.currentTarget.setAttribute('aria-expanded', toe ? 'false' : 'true'); S.klap[sleutel] = toe ? ' ' : g.naam; G.fx('tik');
        } }, h('span', null, g.naam), ic('rechts', 20, 2.2)),
        h('div', { class: 'rijen' + (rijKlas ? ' ' + rijKlas : '') }, g.rijen));
      return groep;
    }));
    var zoek = h('input', { type: 'text', class: 'zoekveld', placeholder: zoekTekst, 'aria-label': zoekTekst, oninput: function (e) {
      var q = e.target.value.trim().toLowerCase(), raak = 0;
      doos.classList.toggle('zoekt', !!q);
      Array.prototype.forEach.call(doos.querySelectorAll('.hfdgroep'), function (g) {
        var n = 0;
        Array.prototype.forEach.call(g.querySelectorAll('[data-zoek]'), function (r) { var past = !q || r.dataset.zoek.indexOf(q) >= 0; r.style.display = past ? '' : 'none'; if (past) n++; });
        g.style.display = n ? '' : 'none'; raak += n;
      });
      niets.style.display = raak ? 'none' : '';
    } });
    return [zoek, niets, doos];
  }
  function zoekbaar(el, tekst) { el.dataset.zoek = String(tekst).toLowerCase(); return el; }
  function perHoofdstuk(lijst) {
    var groepen = [], huidig = null;
    lijst.forEach(function (m, x) {
      if (m.hoofdstuk) return;
      var hfd = hoofdstukVan(m);
      if (!huidig || huidig.naam !== hfd) groepen.push(huidig = { naam: hfd, stuk: [], rijen: [] });
      huidig.stuk.push({ m: m, x: x });
    });
    return groepen;
  }
  function openHoofdstuk(lijst, i, sleutel, groepen) {
    if (S.klap[sleutel]) return S.klap[sleutel];
    var doel = null; lijst.forEach(function (m) { if (m.id === P.lint) doel = m; });
    doel = doel || (lijst[i] && !lijst[i].hoofdstuk ? lijst[i] : null);
    return doel ? hoofdstukVan(doel) : groepen[0].naam;
  }
  function zoekVan(m) { var y = Math.floor(m.y); return (m.kop || '') + ' ' + (m.tekst || '') + ' ' + (m.plek || '') + ' ' + (y > 1800 ? y : ''); }
  function inhoudVeel(lijst, i) {
    var groepen = perHoofdstuk(lijst);
    groepen.forEach(function (g) {
      var jaar = 0;
      g.rijen = g.stuk.map(function (r) {
        var m = r.m, y = Math.floor(m.y), kop = g.stuk.length > 8 && y > 1800 && y !== jaar ? h('span', { class: 'jaarkop' }, y) : null; if (y > 1800) jaar = y;
        return [kop, zoekbaar(h('button', { class: 'inhoudregel' + (m.id === P.lint ? ' hier' : ''), onclick: function () { slaOm(r.x, r.x >= i ? 'n' : 'p'); } }, h('span', null, m.id === P.lint ? h('span', { class: 'lintje', role: 'img', 'aria-label': T.lint.inhoud }) : null, m.kop), h('small', null, m.wanneer)), zoekVan(m))];
      });
    });
    return klapLijst(groepen, openHoofdstuk(lijst, i, 'inhoud', groepen), 'inhoud', T.inhoud.zoek);
  }
  /* Vragen die iets oproepen: kies er een, en je begint meteen te vertellen */
  function sprongVragen() {
    return h('div', { class: 'laag blad sprong', 'data-rol': 'vragen', style: 'gap:10px' },
      kop(T.vragen.titel, T.vast.terug, function () { S.sprong = 'inhoud'; teken(true); }),
      h('span', { class: 'uitleg' }, T.vragen.uitleg),
      T.vragen.groepen.map(function (g) {
        return [h('span', { class: 'kopje', style: 'margin-top:10px' }, g.naam), g.vragen.map(function (v) {
          var af = P.momenten.filter(function (m) { return m.vraag === v[0] && !P.weg[m.id] && !P.begraven[m.id]; })[0];
          return h('button', { class: 'hoofdstuk regel' + (af ? ' af' : ''), 'aria-label': af ? v[0] + ' ' + T.vragen.af : null, onclick: function () {
            if (af) { S.sprong = ''; S.naar = af.id; S.sla = 'n'; G.fx('papier'); teken(true); return; }
            S.sprong = ''; beginSchrijven('dagboek'); S.f.vraag = v[0]; S.f.titel = v[1]; S.f.wanneer = 'jaar'; teken(true);
          } }, h('span', null, v[0]), af ? h('span', { class: 'vinkje', 'aria-hidden': 'true' }, ic('vink', 18, 2.4)) : null);
        })];
      }));
  }
  /* Terugblik: wat er in een periode was, met echte getallen (alleen voor jou; besluit eigenaar 7 december 2026), en wat er op deze dag in je leven staat */
  function sprongTerugblik(lijst, i) {
    var per = S.terugblik || 'maand', nu = new Date(), vanaf = per === 'maand' ? nu.getTime() - 30 * 864e5 : per === 'jaar' ? new Date(nu.getFullYear(), 0, 1).getTime() : 0;
    var tel = {}; P.daden.forEach(function (d) { if (d.t >= vanaf) tel[d.soort] = (tel[d.soort] || 0) + 1; });
    var BEELD = { wolk: 'wolken/wolk1', boog: 'weer/regenboog', zon: 'weer/zon', paraplu: 'weer/paraplu', ikook: 'weer/blad', moment: 'tuin/dagboek-open', plekje: 'tuin/sprietje' };
    var soorten = ['wolk', 'boog', 'zon', 'paraplu', 'ikook', 'moment', 'plekje'].filter(function (k) { return tel[k]; });
    var ga = function (m) { var x = lijst.indexOf(m); return function () { slaOm(x, x >= i ? 'n' : 'p'); }; };
    var echte = lijst.filter(function (m) { return !m.hoofdstuk; });
    // Vandaag in jouw leven: dezelfde dag, anders dezelfde maand, anders dezelfde tijd van het jaar
    var szn = function (mnd) { return mnd < 2 || mnd === 11 ? 0 : mnd < 5 ? 1 : mnd < 8 ? 2 : 3; };
    var toen = echte.filter(function (m) { return m.datum && !m.leeftijd && !m.alleenJaar && +m.datum.slice(0, 4) < nu.getFullYear(); }).map(function (m) {
      var d = new Date(m.datum + 'T12:00:00'), trap = d.getMonth() === nu.getMonth() ? (d.getDate() === nu.getDate() ? 0 : 1) : szn(d.getMonth()) === szn(nu.getMonth()) ? 2 : 9;
      return { m: m, trap: trap, jaar: nu.getFullYear() - d.getFullYear() };
    }).filter(function (o) { return o.trap < 9; }).sort(function (a, b) { return a.trap - b.trap; });
    if (toen.length) toen = toen.filter(function (o) { return o.trap === toen[0].trap; }).slice(0, 3);
    var nieuw = echte.filter(function (m) { return m.gemaakt && m.gemaakt >= vanaf; });
    var fotos = echte.filter(function (m) { return m.foto && !m.dicht; }).slice(-6);
    return h('div', { class: 'laag blad sprong', 'data-rol': 'terugblik', style: 'gap:10px' },
      kop(T.terug.titel, T.vast.terug, function () { S.sprong = 'inhoud'; teken(true); }),
      h('span', { class: 'uitleg' }, T.terug.uitleg),
      h('span', { class: 'kopje', style: 'margin-top:8px' }, T.terug.vandaag),
      toen.length ? toen.map(function (o) {
        return h('button', { class: 'terugkaart', onclick: ga(o.m) },
          o.m.foto && !o.m.dicht && h('img', { src: o.m.foto, alt: '' }),
          h('span', null, h('small', null, vul(T.terug.trap[o.trap], { n: o.jaar })), h('b', null, o.m.kop), !o.m.dicht && o.m.tekst && h('i', null, flard(o.m.tekst, 14))));
      }) : h('span', { class: 'lopend', style: 'color:var(--bruin)' }, T.terug.nietsVandaag),
      h('span', { class: 'kopje', style: 'margin-top:12px' }, T.terug.periode),
      h('div', { class: 'drie' }, ['maand', 'jaar', 'alles'].map(function (k) {
        return h('button', { class: 'keuze' + (per === k ? ' gekozen' : ''), 'aria-pressed': per === k ? 'true' : 'false', onclick: function () { S.terugblik = k; teken(); } }, T.terug.per[k]);
      })),
      soorten.length ? h('div', { class: 'teltegels' }, soorten.map(function (k) {
        return h('div', { class: 'teltegel' }, h('img', { src: A + BEELD[k] + '.png', alt: '' }), h('b', null, tel[k]), h('span', null, T.terug.rij[k][tel[k] === 1 ? 0 : 1]));
      })) : h('div', { class: 'kaart zand', style: 'flex-shrink:0' }, h('span', { class: 'serif', style: 'font-size:18px;line-height:26px' }, T.terug.stil)),
      nieuw.length > 0 && [h('span', { class: 'kopje', style: 'margin-top:8px' }, T.terug.bewaard),
        nieuw.map(function (m) { return h('button', { class: 'hoofdstuk regel', onclick: ga(m) }, h('span', null, m.kop), h('small', null, m.wanneer)); })],
      fotos.length > 0 && [h('span', { class: 'kopje', style: 'margin-top:8px' }, T.terug.fotos),
        h('div', { class: 'terugfotos' }, fotos.map(function (m) { return h('button', { 'aria-label': m.kop, onclick: ga(m) }, h('img', { src: m.foto, alt: '' })); }))],
      h('span', { class: 'klein', style: 'margin-top:8px' }, T.terug.voet));
  }
  function sprongTijdlijn(lijst, i) {
    return h('div', { class: 'laag blad sprong', 'data-rol': 'tijdlijn', style: 'gap:10px' },
      kop(T.inhoud.tijdlijn, T.vast.terug, function () { S.sprong = 'inhoud'; teken(true); }),
      h('span', { class: 'uitleg' }, T.inhoud.tijdlijnUitleg),
      lijst.filter(function (m) { return !m.hoofdstuk; }).length > 12 ? (function () {
        var groepen = perHoofdstuk(lijst);
        groepen.forEach(function (g) { g.rijen = g.stuk.map(function (r) { return zoekbaar(h('button', { onclick: function () { slaOm(r.x, r.x >= i ? 'n' : 'p'); } }, h('i', { 'aria-hidden': 'true' }), h('b', null, r.m.wanneer), h('span', null, r.m.kop)), zoekVan(r.m)); }); });
        return klapLijst(groepen, openHoofdstuk(lijst, i, 'tijdlijn', groepen), 'tijdlijn', T.inhoud.zoek, 'lijn');
      })() : h('div', { class: 'lijn' }, lijst.map(function (m, x) {
        return m.hoofdstuk ? null : h('button', { onclick: function () { slaOm(x, x >= i ? 'n' : 'p'); } }, h('i', { 'aria-hidden': 'true' }), h('b', null, m.wanneer), h('span', null, m.kop));
      })));
  }
  function sprongGedachten() {
    return h('div', { class: 'laag blad sprong', 'data-rol': 'gedachten' },
      kop(T.inhoud.gedachten, T.vast.terug, function () { S.gedachteBewerk = ''; S.sprong = 'inhoud'; teken(true); }),
      h('span', { class: 'uitleg' }, T.inhoud.gedachtenUitleg),
      (function () {
        var alle = gedachtenLijst(), kaart = function (g) {
        var wanneer = g.wanneer || ((g.datum === vandaag() ? T.inhoud.vandaag : datumTekst(g.datum)) + (g.soort ? ' · ' + g.soort : ''));
        if (S.gedachteBewerk === g.id) return h('div', { class: 'kaart', style: 'border-radius:22px;gap:8px;flex-shrink:0' },
          tekstvak(S, 'gedachteTekst', { 'aria-label': T.inhoud.jeGedachte, style: 'height:130px' }),
          h('div', { class: 'wrap' },
            h('button', { class: 'pil', style: 'border:0;background:var(--warm);color:#fff;padding:0 20px', onclick: function () { g.tekst = S.gedachteTekst.trim() || g.tekst; S.gedachteBewerk = ''; bewaar(); teken(); } }, T.vast.opslaan),
            h('button', { class: 'tekstknop', style: 'padding:0 14px', onclick: function () { S.gedachteBewerk = ''; teken(); } }, T.vast.annuleren)));
        return h('div', { class: 'kaart', style: 'border-radius:22px;gap:8px;flex-shrink:0' },
          h('span', { class: 'serif', style: 'font-size:var(--tekst);line-height:1.5;white-space:pre-line' }, g.tekst),
          h('span', { class: 'klein', style: 'font-size:15px;font-weight:700' }, wanneer),
          !g.proef && h('div', { class: 'wrap' },
            h('button', { class: 'pil', style: 'min-height:44px;font-size:15px', onclick: function () { S.gedachteBewerk = g.id; S.gedachteTekst = g.tekst; if (g.datum) S.klap.gedachten = new Date(g.datum + 'T12:00:00').toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' }); teken(); } }, T.dagboek.wijzigen),
            h('button', { class: 'meld', style: 'color:#8A2A25', onclick: function () { P.gedachten = P.gedachten.filter(function (x) { return x.id !== g.id; }); bewaar(); teken(); } }, T.dagboek.verwijderen)));
        };
        if (alle.length <= 12) return alle.map(kaart);
        // Veel gedachten: per maand, de nieuwste maand open
        var groepen = [], huidig = null;
        alle.forEach(function (g) {
          var naam = g.datum ? new Date(g.datum + 'T12:00:00').toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' }) : T.inhoud.eerder;
          if (!huidig || huidig.naam !== naam) groepen.push(huidig = { naam: naam, rijen: [] });
          huidig.rijen.push(zoekbaar(kaart(g), g.tekst + ' ' + naam));
        });
        return klapLijst(groepen, S.klap.gedachten || groepen[0].naam, 'gedachten', T.inhoud.zoekGedachten, 'kaarten');
      })(),
      P.gedachten.length === 0 && h('span', { class: 'lopend', style: 'color:var(--bruin)' }, T.inhoud.geenGedachten));
  }
  function sprongMensen() {
    return h('div', { class: 'laag blad sprong', 'data-rol': 'mensen' },
      kop(T.inhoud.mensen, T.vast.terug, function () { S.sprong = 'inhoud'; teken(true); }),
      h('span', { class: 'uitleg' }, T.mensen.uitleg),
      (function () {
        var alle = mensenLijst(), rij = function (p) { return h('button', { class: 'persoonrij', onclick: function () { S.persoon = p.id; S.sprong = 'persoon'; teken(true); } }, p.naam, h('small', null, p.wie)); };
        if (alle.length <= 12) return alle.map(rij);
        // Veel mensen: op alfabet, met een zoekveld; de lijst blijft één geheel
        var niets = h('span', { class: 'uitleg', style: 'display:none', role: 'status' }, T.inhoud.zoekNiets), letter = '';
        var doos = h('div', { class: 'hfdlijst' }, alle.slice().sort(function (a, b) { return a.naam.localeCompare(b.naam, 'nl'); }).map(function (p) {
          var l = p.naam.charAt(0).toUpperCase(), kop = l !== letter ? h('span', { class: 'jaarkop' }, l) : null; letter = l;
          return [kop, zoekbaar(rij(p), p.naam + ' ' + p.wie)];
        }));
        var zoek = h('input', { type: 'text', class: 'zoekveld', placeholder: T.mensen.zoek, 'aria-label': T.mensen.zoek, oninput: function (e) {
          var q = e.target.value.trim().toLowerCase(), raak = 0;
          doos.classList.toggle('zoekt', !!q);
          Array.prototype.forEach.call(doos.querySelectorAll('[data-zoek]'), function (r) { var past = !q || r.dataset.zoek.indexOf(q) >= 0; r.style.display = past ? '' : 'none'; if (past) raak++; });
          niets.style.display = raak ? 'none' : '';
        } });
        return [zoek, niets, doos];
      })(),
      h('button', { class: 'groteknop warm', onclick: function () { S.pf = { id: '', naam: '', wie: '', verhaal: '' }; S.sprong = 'persoonform'; teken(true); } }, T.mensen.toevoegen));
  }
  function sprongPersoon(lijst) {
    var p = mensenLijst().filter(function (x) { return x.id === S.persoon; })[0] || P.mensen[0];
    if (!p) return sprongMensen();
    var bij = []; lijst.forEach(function (m, x) { if ((m.wie || []).indexOf(p.id) >= 0) bij.push([m, x]); });
    return h('div', { class: 'laag blad sprong', 'data-rol': 'persoon' },
      kop(p.naam, T.vast.terug, function () { S.sprong = 'mensen'; teken(true); }),
      p.wie && h('span', { style: 'font-size:17px;font-weight:700;color:var(--warm)' }, p.wie),
      p.foto && h('img', { src: p.foto, alt: T.mensen.fotoAlt, style: 'width:100%;max-height:240px;object-fit:cover;border-radius:14px;border:6px solid #fff;box-sizing:border-box;box-shadow:0 3px 10px rgba(43,51,64,.18)' }),
      h('p', { style: 'font-size:var(--tekst);line-height:1.5;font-weight:600;white-space:pre-line' }, p.verhaal),
      h('label', { class: 'fotoknop', style: 'align-self:flex-start;flex-grow:0' }, p.foto ? T.mensen.andereFoto : T.mensen.foto,
        h('input', { type: 'file', accept: 'image/*', class: 'verborgen', onchange: function (e) { var b = e.target.files && e.target.files[0]; if (b) leesFoto(b, function (u) { p.foto = u; if (!bewaar()) { p.foto = ''; bewaar(); bericht(T.bewaar.vol); } teken(); }); } })),
      h('button', { class: 'pil', style: 'align-self:flex-start;flex-shrink:0', onclick: function () { S.pf = { id: p.id, naam: p.naam, wie: p.wie, verhaal: p.verhaal }; S.sprong = 'persoonform'; teken(true); } }, T.mensen.wijzigKnop),
      h('span', { class: 'kopje' }, vul(T.mensen.herinneringenMet, { naam: p.naam })),
      bij.map(function (b) { return h('button', { class: 'persoonrij', style: 'min-height:56px;font-size:18px;font-weight:500', onclick: function () { slaOm(b[1], 'n'); } }, b[0].kop); }),
      bij.length === 0 && h('span', { class: 'uitleg' }, T.mensen.geen));
  }
  function sprongPersoonForm() {
    var f = S.pf;
    return h('div', { class: 'laag blad sprong', 'data-rol': 'pform' },
      kop(f.id ? T.mensen.wijzig : T.mensen.nieuw, T.vast.terug, function () { S.sprong = f.id ? 'persoon' : 'mensen'; teken(true); }),
      h('label', { class: 'veld', for: 'pnaam' }, T.mensen.hoeNoem),
      veld(f, 'naam', { id: 'pnaam', placeholder: T.mensen.hoeNoemPlek }),
      h('label', { class: 'veld', for: 'pwie' }, T.mensen.wieVoorJou),
      veld(f, 'wie', { id: 'pwie', placeholder: T.mensen.wieVoorJouPlek }),
      h('label', { class: 'veld', for: 'pverhaal' }, T.mensen.verhaal),
      tekstvak(f, 'verhaal', { id: 'pverhaal', style: 'height:170px' }),
      h('button', { class: 'groteknop warm', onclick: function () {
        var p = f.id ? P.mensen.filter(function (x) { return x.id === f.id; })[0] : null;
        if (!p) { p = { id: nieuwId('q'), foto: '' }; P.mensen.push(p); }
        p.naam = f.naam.trim() || T.mensen.zonderNaam; p.wie = f.wie.trim(); p.verhaal = f.verhaal;
        bewaar(); S.persoon = p.id; S.sprong = 'persoon'; teken(true);
      } }, T.vast.opslaan));
  }
  function sprongDelen() {
    return h('div', { class: 'laag blad sprong', 'data-rol': 'delen' },
      kop(T.delen.titel, T.vast.terug, function () { S.sprong = ''; teken(); }),
      h('span', { class: 'lopend', style: 'color:var(--bruin)' }, T.delen.uitleg),
      P.mensen.map(function (p) {
        return h('button', { class: 'persoonrij', onclick: function () { P.delen[S.deelId] = { naar: p.id, staat: 'wacht' }; bewaar(); wachtOpDelen(S.deelId); S.sprong = ''; teken(); } }, p.naam, h('small', null, p.wie));
      }),
      h('span', { class: 'klein', style: 'font-size:15px' }, T.delen.demo));
  }
  /* In de demo accepteert de ander na een paar tellen vanzelf */
  function wachtOpDelen(id) {
    setTimeout(function () {
      var d = P.delen[id]; if (!d || d.staat !== 'wacht') return;
      d.staat = 'ok'; d.tekst = T.delen.voorbeeld; d.foto = A + 'tuin/boom.png'; bewaar(); // de ander mag één foto toevoegen
      if (S.dagboek) teken();
    }, 7000);
  }
  function sprongAfdruk() {
    var a = S.afdruk, rij = function (tekst, sleutel) { var v = vink(tekst, a[sleutel], function (e) { a[sleutel] = e.target.checked; }); v.style.cssText = 'min-height:52px;padding:0 16px;border-radius:18px;background:#fff;font-size:17px;flex-shrink:0'; return v; };
    return h('div', { class: 'laag blad sprong', 'data-rol': 'afdruk' },
      kop(T.afdruk.titel, T.vast.terug, function () { S.sprong = 'inhoud'; teken(true); }),
      h('span', { class: 'lopend', style: 'color:var(--bruin)' }, T.afdruk.uitleg),
      rij(T.afdruk.herinneringen, 'h'), rij(T.afdruk.mensen, 'm'), rij(T.afdruk.gedachten, 'g'), rij(T.afdruk.slot, 's'),
      h('span', { class: 'kopje', style: 'margin-top:8px' }, T.afdruk.kies),
      h('div', { class: 'afdrukkeuze' }, ['sober', 'opmaak'].map(function (k) {
        var aan = (S.afdrukSoort || 'sober') === k;
        return h('button', { class: 'keuze drukproef' + (aan ? ' gekozen' : ''), 'aria-pressed': aan ? 'true' : 'false', onclick: function () { G.fx('tik'); S.afdrukSoort = k; S.afdrukBericht = ''; teken(); } },
          h('span', { class: 'vel' }, h('img', { src: A + 'boek/voorbeeld-' + k + '.jpg', alt: T.afdruk[k + 'Alt'] })), h('b', null, T.afdruk[k]), h('small', null, T.afdruk[k + 'Prijs']));
      })),
      h('p', { class: 'klein' }, T.afdruk[(S.afdrukSoort || 'sober') + 'Uitleg']),
      h('button', { class: 'groteknop warm', onclick: function () { S.afdrukBericht = S.afdrukSoort === 'opmaak' ? T.afdruk.opmaakDemo : T.afdruk.pdfDemo; teken(); } }, S.afdrukSoort === 'opmaak' ? T.afdruk.opmaakKnop : T.afdruk.pdf),
      h('button', { class: 'groteknop', style: 'border:2px solid var(--warm);background:#fff;color:var(--warm)', onclick: function () { S.afdrukBericht = T.afdruk.boekDemo; teken(); } }, T.afdruk.boek, h('small', null, T.afdruk.boekUitleg)),
      h('span', { class: 'uitleg', role: 'status', style: 'min-height:24px;font-weight:700;color:var(--lei-donker)' }, S.afdrukBericht));
  }

  /* Een moment wijzigen of verwijderen */
  function beginBewerk(m) { S.bewerk = m.id; S.bf = { titel: m.titel, plek: m.plek || '', tekst: m.tekst || '', zicht: m.zicht === 'vrienden' ? 'vrienden' : 'ik', slot: !!m.slot, vorm: m.vorm || '', fotos: [m.foto].concat(m.meer || []).filter(Boolean), bijschrift: m.bijschrift || '', vroeger: !!m.vroeger, jaar: '' }; S.zeker = false; teken(true); }
  function laagBewerk(vers) {
    var f = S.bf, dicht = function () { S.bewerk = ''; S.bf = null; S.zeker = false; teken(); };
    return h('div', { class: 'laag schuif' + (vers ? ' nieuw' : ''), role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'vel', 'data-rol': 'bewerk' },
        h('span', { class: 'titel', style: 'font-size:24px' }, T.dagboek.wijzigTitel),
        S.zeker ? [
          h('p', { style: 'font-size:18px;line-height:26px;font-weight:700' }, T.dagboek.zeker),
          h('button', { class: 'groteknop', style: 'background:#8A2A25;color:#fff', onclick: function () { G.fx('blad'); P.weg[S.bewerk] = Date.now(); P.laatstWeg = S.bewerk; bewaar(); dicht(); } }, T.dagboek.ja),
          h('button', { class: 'groteknop licht', style: 'border-color:var(--lei)', onclick: dicht }, T.dagboek.nee)
        ] : [
          h('label', { class: 'veld', for: 'btitel' }, T.dagboek.veldTitel),
          veld(f, 'titel', { id: 'btitel' }),
          h('label', { class: 'veld', for: 'bplek' }, T.dagboek.veldWaar),
          veld(f, 'plek', { id: 'bplek' }),
          f.vroeger && [
            h('label', { class: 'veld', for: 'bjaar' }, T.dagboek.veldJaar),
            veld(f, 'jaar', { id: 'bjaar', inputMode: 'numeric', maxLength: 4, placeholder: T.bewaar.welkJaarPlek, na: function (e) { f.jaar = e.target.value = e.target.value.replace(/[^0-9]/g, ''); } })],
          h('label', { class: 'veld', for: 'btekst' }, T.dagboek.veldTekst),
          tekstvak(f, 'tekst', { id: 'btekst', style: 'height:120px' }),
          fotoKeuze(f, 'bbij'),
          h('span', { class: 'veld', style: 'font-size:16px;font-weight:700' }, T.sjabloon.vraag),
          h('div', { class: 'drie' }, ['', 'verhaal', 'fotogroot', 'plakboek', 'brief', 'speciaal'].filter(function (k) { return f.fotos.length || (k !== 'fotogroot' && k !== 'plakboek'); }).map(function (k) {
            return h('button', { class: 'keuze' + (f.vorm === k ? ' gekozen' : ''), 'aria-pressed': f.vorm === k ? 'true' : 'false', onclick: function () { f.vorm = k; teken(); } }, T.sjabloon.namen[k || 'auto']);
          })),
          h('span', { class: 'klein', style: 'font-size:15px;line-height:21px' }, T.sjabloon.uitleg),
          zichtKeuze(f),
          h('button', { class: 'groteknop warm', onclick: function () {
            G.fx('blad');
            var w = { titel: f.titel.trim() || T.dagboek.zonderTitel, plek: f.plek.trim(), tekst: f.tekst.trim(), zicht: f.zicht, slot: f.slot && f.zicht === 'ik', vorm: f.vorm, foto: f.fotos[0] || '', meer: f.fotos.slice(1), bijschrift: f.bijschrift.trim() }, id = S.bewerk;
            var eigen = P.momenten.filter(function (m) { return m.id === id; })[0];
            if (eigen) { eigen.titel = w.titel; eigen.plek = w.plek; eigen.tekst = w.tekst; eigen.zicht = w.zicht; eigen.slot = w.slot; eigen.vorm = w.vorm; eigen.foto = w.foto; eigen.meer = w.meer; eigen.bijschrift = w.bijschrift; if (f.vroeger && geldigJaar(f.jaar)) { eigen.datum = f.jaar + '-07-01'; eigen.alleenJaar = true; delete eigen.vroeger; S.naar = id; } } else P.wijzig[id] = w;
            if (!bewaar()) { w.foto = ''; w.meer = []; if (eigen) { eigen.foto = ''; eigen.meer = []; } bewaar(); bericht(T.bewaar.vol); }
            dicht();
          } }, T.vast.opslaan),
          h('button', { class: 'groteknop', style: 'min-height:52px;font-size:17px;border:2px solid #8A2A25;background:#fff;color:#8A2A25', onclick: function () { S.zeker = true; teken(); } }, T.dagboek.verwijderen),
          h('button', { class: 'tekstknop', onclick: dicht }, T.vast.annuleren)
        ]));
  }

  /* Menu */
  function laagMenu(vers) {
    var rij = function (tekst, onder, rechts, actie) { return h('button', { class: 'rij', onclick: actie }, h('span', null, tekst, onder ? h('small', null, onder) : null), h('b', null, rechts)); };
    var gasten = ['robin', 'konijn', 'vlinder'], nachten = ['klok', 'dag', 'nacht'], jaren = ['kalender', 'zomer', 'herfst', 'winter'];
    return h('div', { class: 'laag blad' + (vers ? ' nieuw' : ''), 'data-rol': 'menu', style: 'gap:10px', role: 'dialog', 'aria-modal': 'true' },
      kop(T.menu.titel, T.vast.sluiten, function () { G.fx('tik'); S.menu = false; S.opnieuw = false; S.profielOpen = false; teken(); }),
      h('div', { class: 'kaart zand', style: 'gap:4px' },
        h('strong', null, T.menu.account),
        h('span', { style: 'font-size:16px;line-height:22px;font-weight:600' }, T.menu.accountUitleg),
        h('div', { class: 'profielrij' },
          h('span', { class: 'profielrond', 'aria-hidden': 'true' }, profielBeeld(30)),
          h('span', { class: 'profielwie' }, h('b', null, P.naam || T.menu.profielGeenNaam), P.geboorte ? h('small', null, vul(T.menu.profielGeboren, { jaar: P.geboorte })) : null),
          h('button', { class: 'pil', onclick: function () { G.fx('tik'); S.profielOpen = true; teken(true); } }, T.menu.profielWijzig))),
      rij(T.test.knop, T.test.knopUitleg, '›', function () { G.fx('tik'); S.menu = false; S.mening = { tekst: '' }; teken(true); }),
      rij(T.adem.knop, T.adem.hint, '›', beginAdem),
      rij(T.winkel.titel, T.winkel.kort, '›', function () { G.fx('tik'); S.menu = false; S.winkel = true; teken(true); }),
      h('span', { class: 'kopje' }, T.menu.instellingen),
      rij(T.slot.menu, T.slot.menuUitleg, P.pin ? T.slot.ingesteld : T.slot.nietIngesteld, function () { S.pad = 'kies'; S.padVoor = null; S.padIn = ''; S.padMelding = P.pin ? T.slot.nieuw : ''; teken(true); }),
      rij(T.menu.groot, '', P.groot ? T.vast.aan : T.vast.uit, function () { P.groot = !P.groot; bewaar(); teken(); }),
      h('span', { class: 'kopje' }, T.menu.lucht),
      rij(T.menu.knopje, T.menu.knopjeUitleg, P.links ? T.menu.links : T.menu.rechts, function () { P.links = !P.links; bewaar(); teken(); }),
      rij(T.menu.wind, T.menu.windUitleg, T.menu.windKeuzes[P.wind || 'wereld'], function () { var k = ['land', 'europa', 'wereld']; P.wind = k[(k.indexOf(P.wind || 'wereld') + 1) % 3]; bewaar(); bouwDek(false); teken(); }),
      rij(T.menu.wolkVan, P.wolkVan === 'niet' ? T.menu.wolkVanNietUitleg : T.menu.wolkVanUitleg, T.menu.wolkVanKeuzes[P.wolkVan || 'land'], function () { P.wolkVan = P.wolkVan === 'niet' ? 'land' : 'niet'; bewaar(); teken(); }),
      rij(T.menu.geluid, T.menu.geluidUitleg, P.geluid ? T.vast.aan : T.vast.uit, function () { P.geluid = !P.geluid; if (P.geluid) P.geluid = G.aan(); else G.uit(); bewaar(); teken(); }),
      rij(T.menu.openOp, '', P.openOp === 'tuin' ? T.vast.tuin : T.vast.lucht, function () { P.openOp = P.openOp === 'tuin' ? 'lucht' : 'tuin'; bewaar(); teken(); }),
      h('span', { class: 'kopje' }, T.menu.over),
      rij(T.menu.hulp, '', T.menu.hulplijnen, function () { S.info = 'hulp'; teken(true); }),
      rij(T.menu.gegevens, '', T.menu.privacy, function () { S.info = 'privacy'; teken(true); }),
      h('span', { class: 'kopje' }, T.menu.demo),
      rij(T.menu.nacht, T.menu.nachtUitleg, T.menu.nachtKeuzes[S.nacht], function () { S.nacht = nachten[(nachten.indexOf(S.nacht) + 1) % 3]; zetTijd(); teken(); }),
      rij(T.menu.proef, T.menu.proefUitleg, S.proef ? T.menu.proefAan : T.menu.proefUit, function () { S.proef = !S.proef; S.klap = {}; teken(); }),
      rij(T.menu.jaar, T.menu.jaarUitleg, T.menu.jaarKeuzes[S.jaar || 'kalender'], function () { S.jaar = jaren[(jaren.indexOf(S.jaar || 'kalender') + 1) % 4]; zetJaargetij(); teken(); }),
      rij(T.menu.diertje, T.menu.diertjeUitleg, T.tuin[S.gast], function () { S.gast = gasten[(gasten.indexOf(S.gast) + 1) % 3]; zetDieren(); teken(); }),
      h('span', { class: 'kopje' }, T.weer.kop),
      h('div', { class: 'twee' }, T.weer.keuzes.map(function (w) {
        return h('button', { class: 'weerknop' + (S.weer === w.soort ? ' gekozen' : ''), 'aria-pressed': S.weer === w.soort ? 'true' : 'false', onclick: function () { beginWeer(w.soort); } }, w.naam, h('small', null, w.uitleg));
      })),
      S.opnieuw ? h('div', { class: 'kaart', style: 'gap:10px' },
        h('span', { class: 'lopend' }, T.menu.opnieuwVraag),
        h('button', { class: 'groteknop', style: 'background:#8A2A25;color:#fff', onclick: function () { try { localStorage.removeItem(SLEUTEL); } catch (e) {} location.reload(); } }, T.menu.opnieuwJa),
        h('button', { class: 'groteknop licht', onclick: function () { S.opnieuw = false; teken(); } }, T.menu.opnieuwNee))
        : rij(T.menu.opnieuw, T.menu.opnieuwUitleg, '', function () { S.opnieuw = true; teken(); }),
      h('div', { style: 'height:10px;flex-shrink:0' }));
  }
  /* Ademmoment: een wolkje ademt, zachte golven gaan mee. Zonder stem of opdrachten; tik om te stoppen. */
  function beginAdem() { G.fx('tik'); S.menu = false; S.adem = true; teken(true); }
  function laagAdem(vers) {
    return h('button', { id: 'adem', class: 'kaal laag' + (vers ? ' nieuw' : ''), 'aria-label': T.adem.stop, onclick: function () { S.adem = false; teken(); } },
      h('span', { class: 'golven', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'),
        h('img', { src: A + 'wolken/wolk1.png', alt: '' })),
      h('span', { class: 'ademtekst' }, T.adem.uitleg));
  }
  /* ---------- Winkeltje: alleen uiterlijk, nooit functies. In de demo is alles gratis te proberen. ---------- */
  var STICKER = { robin: 'dieren/robin', konijn: 'dieren/konijn', vlinder: 'dieren/vlinder', uil: 'dieren/uil', zon: 'weer/zon', ster: 'weer/ster', boog: 'weer/regenboog', paraplu: 'weer/paraplu', blad: 'weer/blad', bloem: 'tuin/bloem', boom: 'tuin/boom', gieter: 'tuin/gieter' };
  var STICKERSETS = [['basis', Object.keys(STICKER)]];
  STICKERSETS.push(['tuin', ['gietertje', 'vogelhuisje', 'laarzen', 'appelmand', 'theepot', 'lantaarn']]);
  STICKERSETS.push(['lente', ['tulpen', 'narcis', 'nestje', 'lammetje', 'bloesem', 'lieveheersbeestje']]);
  STICKERSETS.push(['zomer', ['aardbei', 'schelp', 'strandbal', 'ijsje', 'zonnebloem', 'bootje']]);
  STICKERSETS.push(['herfst', ['kastanje', 'paddenstoel', 'eikenblad', 'pompoen', 'egel', 'regenlaarzen']]);
  STICKERSETS.push(['winter', ['sneeuwvlok', 'wanten', 'kaars', 'dennentak', 'chocomel', 'sneeuwpop']]);
  STICKERSETS.slice(1).forEach(function (set) { set[1].forEach(function (k) { STICKER[k] = 'stickers/' + k; }); });

  function stijl(extra) {
    var a = { 'data-papier': P.stijl.papier, 'data-letter': P.stijl.letter, 'data-lijst': P.stijl.lijst, 'data-omslag': P.stijl.omslag }, k;
    for (k in extra || {}) a[k] = extra[k];
    return a;
  }
  function landTegel(soort, k) { return A + 'achtergronden/' + soort + '-' + (k === 'eigen' ? 'dag' : k) + '.jpg'; }
  /* Eerst kijken, dan kiezen: een voorbeeld van de lucht en de tuin van een landschap */
  function laagLandProef(vers) {
    var k = S.landProef, naam = T.winkel.achtergrond.keuzes.filter(function (x) { return x[0] === k; })[0][1], dicht = function () { S.landProef = ''; teken(); };
    return h('div', { class: 'laag schuif' + (vers ? ' nieuw' : ''), role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'vel', 'data-rol': 'landproef' },
        h('span', { class: 'titel', style: 'font-size:24px' }, naam),
        h('span', { class: 'uitleg' }, T.winkel.proefLand),
        h('div', { class: 'landproef' },
          h('figure', null, h('img', { src: landTegel('lucht', k), alt: '' }), h('figcaption', null, T.winkel.proefLucht)),
          h('figure', null, h('img', { src: landTegel('tuin', k), alt: '' }), h('figcaption', null, T.winkel.proefTuin))),
        h('button', { class: 'groteknop groen', style: 'min-height:52px;font-size:17px', onclick: function () { G.fx('tik'); P.stijl.achtergrond = k; bewaar(); zetJaargetij(); dicht(); } }, T.winkel.kiesLand),
        h('button', { class: 'tekstknop', onclick: dicht }, T.vast.terug)));
  }
  function laagWinkel(vers) {
    var groep = function (sleutel) {
      var g = T.winkel[sleutel];
      return [h('span', { class: 'kopje', style: 'margin-top:8px' }, g.naam),
        h('div', { class: sleutel === 'achtergrond' ? 'landen' : 'wrap' }, g.keuzes.map(function (k) {
          var aan = (P.stijl[sleutel] || g.keuzes[0][0]) === k[0];
          if (sleutel === 'achtergrond') return h('button', { class: 'keuze land' + (aan ? ' gekozen' : ''), 'aria-pressed': aan ? 'true' : 'false', onclick: function () { G.fx('tik'); S.landProef = k[0]; teken(true); } },
            h('i', { class: 'plaatje', style: 'background-image:url(' + landTegel('lucht', k[0]) + ')' }), h('b', null, k[1]), h('small', null, k[3] ? T.winkel.gratis : T.winkel.extra));
          return h('button', { class: 'keuze staal' + (aan ? ' gekozen' : ''), 'aria-pressed': aan ? 'true' : 'false', onclick: function () { G.fx('tik'); P.stijl[sleutel] = k[0]; bewaar(); if (sleutel === 'omslag') bouwTuin(); teken(); } },
            sleutel === 'omslag' ? h('img', { class: 'boekje', src: boekPlaatje(k[0]), alt: '' }) : k[2] && h('i', { style: 'background:' + k[2] }), k[1], h('small', null, k[3] ? T.winkel.gratis : T.winkel.extra));
        }))];
    };
    return h('div', { class: 'laag blad' + (vers ? ' nieuw' : ''), 'data-rol': 'winkel', style: 'gap:10px', role: 'dialog', 'aria-modal': 'true' },
      kop(T.winkel.titel, T.vast.sluiten, function () { S.winkel = false; teken(); }),
      h('p', { class: 'uitleg' }, T.winkel.uitleg),
      h('div', stijl({ class: 'proef' }),
        h('div', { class: 'kaft', 'aria-hidden': 'true' }, T.dagboek.titel),
        h('div', { class: 'bladzijde vorm-fotogroot', 'aria-hidden': 'true' },
          h('span', { class: 'etiket' }, T.winkel.proefDatum), h('h2', null, T.winkel.proefTitel),
          h('img', { class: 'foto', src: A + 'achtergronden/tuin-dag.jpg', alt: '' }),
          h('span', { class: 'verhaal' }, T.winkel.proefTekst),
          P.stijl.randje === 'aan' && randje({ datum: '2026-07-01' }))),
      groep('achtergrond'), h('p', { class: 'klein' }, T.winkel.achtergrondUitleg),
      groep('papier'), groep('letter'), groep('lijst'), groep('omslag'), groep('randje'),
      h('span', { class: 'kopje', style: 'margin-top:8px' }, T.winkel.stickers),
      STICKERSETS.map(function (set) {
        return [h('span', { class: 'setkop' }, T.winkel.setNaam[set[0]], h('small', null, set[0] === 'basis' ? T.winkel.gratis : T.winkel.extra)),
          h('div', { class: 'stickervel', 'aria-hidden': 'true' }, set[1].map(function (k) { return h('img', { src: A + STICKER[k] + '.png', alt: '' }); }))];
      }),
      h('p', { class: 'klein' }, T.winkel.stickersUitleg),
      h('p', { class: 'klein' }, T.winkel.voet));
  }
  /* Stickers plakken: het setje van dit jaargetij staat bovenaan, dan de stickers van de tuin; de rest is ingeklapt */
  function seizoenNu() { var m = new Date().getMonth(); return m >= 2 && m <= 4 ? 'lente' : m >= 5 && m <= 7 ? 'zomer' : m >= 8 && m <= 10 ? 'herfst' : 'winter'; }
  function stickerVolgorde() {
    var nu = S.stickerSet || seizoenNu();
    return STICKERSETS.slice().sort(function (a, b) { var r = function (s) { return s[0] === nu ? 0 : s[0] === 'basis' ? 1 : 2; }; return r(a) - r(b); });
  }
  function laagSticker(vers) {
    var id = S.sticker, dicht = function () { S.sticker = ''; S.stickerSet = ''; teken(); };
    return h('div', { class: 'laag schuif' + (vers ? ' nieuw' : ''), role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'vel', 'data-rol': 'sticker' },
        h('span', { class: 'titel', style: 'font-size:24px' }, T.winkel.kiesSticker),
        h('span', { class: 'uitleg' }, T.winkel.stickerUitleg),
        stickerVolgorde().map(function (set) {
          var open = set[0] === 'basis' || set[0] === (S.stickerSet || seizoenNu());
          if (!open) return h('button', { class: 'hfdknop setknop', 'aria-expanded': 'false', onclick: function () { G.fx('tik'); S.stickerSet = set[0]; teken(); } }, h('span', null, T.winkel.setNaam[set[0]]), ic('rechts', 20, 2.2));
          return [h('span', { class: 'setkop' }, T.winkel.setNaam[set[0]]), h('div', { class: 'stickervel' }, set[1].map(function (k) {
            return h('button', { class: 'plakker', 'aria-label': T.winkel.stickerNaam[k], onclick: function () {
              G.fx('tik'); var l = P.stickers[id] || []; if (l.length < 6) l.push(k); P.stickers[id] = l; bewaar(); dicht();
            } }, h('img', { src: A + STICKER[k] + '.png', alt: '' }));
          }))];
        }),
        h('button', { class: 'tekstknop', onclick: dicht }, T.vast.annuleren)));
  }
  function laagHulp(vers) {
    return h('div', { class: 'laag blad' + (vers ? ' nieuw' : ''), 'data-rol': 'hulp', role: 'dialog', 'aria-modal': 'true' },
      kop(T.hulp.titel, T.vast.sluiten, function () { S.info = ''; teken(); }),
      h('p', { class: 'lopend' }, T.hulp.intro),
      T.hulp.lijnen.map(function (l) {
        return h('div', { class: 'kaart', style: 'flex-shrink:0' }, h('strong', null, l.kop), h('span', { class: 'lopend' }, l.tekst),
          l.bel.map(function (b) { return h('a', { class: 'bel', href: 'tel:' + b[1] }, b[0]); }));
      }),
      h('p', { class: 'uitleg', style: 'font-size:15px' }, T.hulp.voet));
  }
  function laagPrivacy(vers) {
    return h('div', { class: 'laag blad' + (vers ? ' nieuw' : ''), 'data-rol': 'privacy', role: 'dialog', 'aria-modal': 'true' },
      kop(T.privacy.titel, T.vast.sluiten, function () { S.info = ''; teken(); }),
      h('p', { class: 'lopend' }, T.privacy.intro),
      T.privacy.blokken.map(function (b) { return h('div', { class: 'kaart', style: 'flex-shrink:0' }, h('strong', null, b[0]), h('span', { class: 'lopend' }, b[1])); }));
  }
  /* Testversie: een reactie schrijven en zelf versturen (deelmenu van het toestel, anders een e-mail) */
  function laagMening(vers) {
    var dicht = function () { S.mening = null; teken(); };
    var stuur = function () {
      var t = (document.getElementById('mening').value || '').trim();
      if (!t) { bericht(T.test.leeg); return; }
      G.fx('tik');
      var klaar = function () { dicht(); };
      if (navigator.share) navigator.share({ title: T.test.onderwerp, text: T.test.onderwerp + '\n\n' + t }).then(klaar, function () {});
      else { location.href = 'mailto:' + T.test.mail + '?subject=' + encodeURIComponent(T.test.onderwerp) + '&body=' + encodeURIComponent(t); klaar(); }
    };
    var veld = h('textarea', { id: 'mening', rows: '6', placeholder: T.test.plek, 'aria-label': T.test.veld, oninput: function () { S.mening.tekst = this.value; } });
    veld.value = S.mening.tekst || '';
    return h('div', { class: 'laag blad' + (vers ? ' nieuw' : ''), 'data-rol': 'mening', style: 'gap:10px', role: 'dialog', 'aria-modal': 'true' },
      kop(T.test.titel, T.vast.sluiten, dicht),
      h('p', { class: 'uitleg' }, T.test.uitleg),
      h('ul', { class: 'testvragen' }, T.test.vragen.map(function (x) { return h('li', null, x); })),
      veld,
      h('button', { class: 'groteknop groen', style: 'min-height:52px;font-size:17px', onclick: stuur }, T.test.verstuur),
      h('p', { class: 'klein' }, T.test.verstuurUitleg));
  }
  /* Profiel wijzigen: een eigen foto, of een plaatje uit de tuin of uit een setje van het winkeltje */
  function laagProfiel(vers) {
    var dicht = function () { S.profielOpen = false; S.profielSet = ''; zetMenuknop(); teken(); };
    return h('div', { class: 'laag blad' + (vers ? ' nieuw' : ''), 'data-rol': 'profiel', style: 'gap:10px', role: 'dialog', 'aria-modal': 'true' },
      kop(T.menu.profielTitel, T.vast.sluiten, dicht),
      h('div', { class: 'profielrij' },
        h('span', { class: 'profielrond', 'aria-hidden': 'true' }, profielBeeld(30)),
        h('label', { class: 'fotoknop', style: 'flex-grow:0' }, P.profiel && P.profiel.indexOf('sticker:') ? T.menu.profielAnder : T.menu.profielFoto,
          h('input', { id: 'gprofiel', type: 'file', accept: 'image/*', class: 'verborgen', onchange: function (e) { var b = e.target.files && e.target.files[0]; if (b) leesProfiel(b, function (u) { P.profiel = u; if (!bewaar()) { P.profiel = ''; bewaar(); bericht(T.bewaar.vol); } zetMenuknop(); teken(); }); } })),
        P.profiel && h('button', { class: 'tekstknop', onclick: function () { G.fx('tik'); P.profiel = ''; bewaar(); zetMenuknop(); teken(); } }, T.menu.profielWeg)),
      h('p', { class: 'klein' }, T.menu.profielUitleg),
      h('label', { class: 'veld', for: 'gnaam', style: 'margin-top:6px' }, T.omslag.naamVeld),
      veld(P, 'naam', { id: 'gnaam', maxLength: 30, style: 'height:52px', na: function () { bewaar(); } }),
      h('label', { class: 'veld', for: 'gjaar', style: 'margin-top:6px' }, T.menu.geboortejaar),
      veld(P, 'geboorte', { id: 'gjaar', inputMode: 'numeric', maxLength: 4, placeholder: T.bewaar.geborenPlek, style: 'height:52px', na: function (e) { P.geboorte = e.target.value = e.target.value.replace(/[^0-9]/g, ''); bewaar(); } }),
      h('span', { class: 'klein' }, T.menu.geboortejaarUitleg),
      h('span', { class: 'kopje', style: 'margin-top:8px' }, T.menu.profielDier),
      STICKERSETS.map(function (set) {
        var open = set[0] === 'basis' || set[0] === S.profielSet || P.profiel === 'sticker:' + set[1].filter(function (k) { return P.profiel === 'sticker:' + k; })[0];
        if (!open) return h('button', { class: 'hfdknop setknop', 'aria-expanded': 'false', onclick: function () { G.fx('tik'); S.profielSet = set[0]; teken(); } }, h('span', null, T.winkel.setNaam[set[0]]), ic('rechts', 20, 2.2));
        return [h('span', { class: 'setkop' }, T.winkel.setNaam[set[0]], h('small', null, set[0] === 'basis' ? T.winkel.gratis : T.winkel.extra)),
          h('div', { class: 'profieldieren' }, (set[0] === 'basis' ? PROFIELDIER : set[1]).map(function (k) {
            var aan = P.profiel === 'sticker:' + k;
            return h('button', { class: 'kiesdier' + (aan ? ' gekozen' : ''), 'aria-label': T.winkel.stickerNaam[k], 'aria-pressed': aan ? 'true' : 'false', onclick: function () { G.fx('tik'); P.profiel = 'sticker:' + k; bewaar(); zetMenuknop(); teken(); } }, h('img', { src: A + STICKER[k] + '.png', alt: '' }));
          }))];
      }),
      h('div', { style: 'height:10px;flex-shrink:0' }));
  }
  /* Eenmalige uitleg bij de eerste foto: kleiner gemaakt, versleuteld, niemand kijkt mee */
  function laagFotoUitleg(vers) {
    var dicht = function () { S.fotoUitleg = null; teken(); };
    return h('div', { class: 'laag schuif' + (vers ? ' nieuw' : ''), style: 'z-index:60', role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'vel', 'data-rol': 'fotouitleg' },
        h('span', { class: 'titel', style: 'font-size:24px' }, T.foto.titel),
        h('ul', { class: 'testvragen', style: 'gap:8px' }, T.foto.punten.map(function (x) { return h('li', null, x); })),
        h('button', { class: 'groteknop groen', style: 'min-height:52px;font-size:17px', onclick: function () {
          var nr = S.fotoUitleg.nr; G.fx('tik'); P.fotoUitleg = true; bewaar(); S.fotoUitleg = null; teken();
          var inv = document.querySelectorAll('input[type=file]')[nr]; if (inv) inv.click();
        } }, T.foto.verder),
        h('button', { class: 'tekstknop', onclick: dicht }, T.vast.annuleren)));
  }
  function laagWelkom() {
    return h('div', { id: 'welkom', class: 'laag', role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'vel' },
        h('h1', { class: 'titel', style: 'font-size:28px' }, T.welkom.titel),
        h('p', { class: 'lopend' }, T.welkom.een),
        h('p', { class: 'lopend' }, T.welkom.twee),
        h('div', { class: 'kaart zand testkaart' }, h('strong', null, T.test.kop), h('ul', null, T.test.punten.map(function (x) { return h('li', null, x); }))),
        h('button', { class: 'groteknop warm', onclick: function () { P.welkom = false; bewaar(); teken(); if (wachtBericht) { bericht(wachtBericht); wachtBericht = ''; } } }, T.welkom.begrepen),
        h('button', { class: 'groteknop licht', style: 'min-height:52px;font-size:17px;border-color:var(--lei)', onclick: function () { S.info = 'hulp'; teken(true); } }, T.welkom.hulplijnen),
        h('button', { class: 'meld', style: 'color:var(--lei);font-size:16px', onclick: function () { S.info = 'privacy'; teken(true); } }, T.welkom.gegevens)));
  }

  /* ---------- Opbouw bij de start ---------- */
  function start() {
    el.scherm = document.getElementById('scherm');
    var tegel = function (naam, top, nacht) { return h('img', { class: 'tegel' + (nacht ? ' nachttegel' : ''), src: A + 'achtergronden/' + naam + '.jpg', alt: '', style: 'top:' + top + 'px' }); };
    el.wereld = h('div', { id: 'wereld' },
      el.dagLucht = tegel('lucht-dag', 0), el.nachtLucht = tegel('lucht-nacht', 0, true),
      el.jaarLucht = h('div', { id: 'jaarlucht', 'aria-hidden': 'true' }),
      el.dagTuin = tegel('tuin-dag', 844), el.jaarTuin = h('img', { class: 'tegel', alt: '', style: 'top:844px;display:none' }), el.nachtTuin = tegel('tuin-nacht', 844, true),
      h('div', { id: 'naad', 'aria-hidden': 'true' }),
      el.schemer = h('div', { id: 'schemer', 'aria-hidden': 'true' }),
      el.tint = h('div', { id: 'tint', 'aria-hidden': 'true' }), el.regen = h('div', { id: 'regen', 'aria-hidden': 'true' }),
      el.lucht = h('div', { id: 'lucht' },
        el.hemel = h('button', { id: 'hemel', class: 'kaal', onclick: function () { beginAdem(); } }, el.zon = h('img', { id: 'zon', src: A + 'weer/zon.png', alt: '' }), el.maan = h('div', { id: 'maan' })),
        el.boog = h('button', { id: 'boog', class: 'kaal onzichtbaar', 'aria-label': T.vast.geefZon, onclick: function () { bericht(T.weer.zonDoor); } }, h('img', { src: A + 'weer/boog.png', alt: '' })),
        el.dek = h('div', { id: 'dek' }), el.eigen = h('div', { id: 'eigen' })),
      el.tuin = h('div', { id: 'tuin' }));
    el.hemel.dataset.y = 70; el.boog.dataset.y = 440;
    var held = false, houd = 0;
    el.scherm.appendChild(el.wereld);
    el.scherm.appendChild(el.bries = h('div', { id: 'bries', 'aria-hidden': 'true' }));
    el.scherm.appendChild(h('div', { id: 'boven' },
      h('div', { id: 'munten', class: 'zacht', role: 'status', 'aria-label': T.vast.muntjes }, h('img', { src: A + 'iconen/munt.png', alt: '' }), el.muntTal = h('span')),
      h('button', { id: 'menuknop', class: 'zacht', 'aria-label': T.vast.menu, onclick: function () { G.fx('tik'); S.menu = true; teken(true); } }, profielBeeld(26))));
    el.scherm.appendChild(el.wind = h('button', { id: 'wind', class: 'zacht', 'aria-label': T.vast.wind, onclick: function () { vlaag(1); } }, ic('wind', 28), h('img', { src: A + 'iconen/munt.png', alt: '' })));
    el.scherm.appendChild(el.stormknop = h('button', { id: 'stormknop', 'aria-label': T.vast.blaasStorm, onclick: blaasStorm }, ic('wind', 34)));
    el.scherm.appendChild(el.flits = h('div', { class: 'flits', 'aria-hidden': 'true' }));
    el.scherm.appendChild(el.zap = h('div', { class: 'flits', 'aria-hidden': 'true' }));
    el.scherm.appendChild(el.bericht = h('div', { id: 'bericht', class: 'zweef' }));
    el.scherm.appendChild(el.tip = h('div', { id: 'tip', class: 'zweef' }, h('span', { style: 'animation:vervaag 7s ease-in-out 1s both' }, T.vast.tip)));
    el.scherm.appendChild(h('div', { id: 'onder' },
      h('button', { class: 'balkknop zacht', onclick: openDagboek }, ic('boek', 24), T.vast.dagboek),
      h('button', { id: 'deel', 'aria-label': T.vast.deel,
        onpointerdown: function () { held = false; clearTimeout(houd); houd = setTimeout(function () { held = true; beginSchrijven('', true); }, 500); },
        onpointerup: function () { clearTimeout(houd); }, onpointerleave: function () { clearTimeout(houd); },
        oncontextmenu: function (e) { e.preventDefault(); },
        onclick: function () { clearTimeout(houd); if (held) { held = false; return; } G.fx('tik'); beginSchrijven(''); } }, ic('pen', 38, 1.9)),
      el.wissel = h('button', { class: 'balkknop zacht', onclick: function () { G.fx('tik'); S.view = S.view === 'tuin' ? 'lucht' : 'tuin'; plaatsWereld(); tekenVast(); } }, ic('pijl', 24), ' ')));
    el.scherm.appendChild(el.onder = h('div', { class: 'houder' }));
    el.scherm.appendChild(el.dagboek = h('div', { id: 'dagboek', role: 'dialog', 'aria-label': T.dagboek.titel }));
    el.scherm.appendChild(el.boven = h('div', { class: 'houder' }));
    setTimeout(function () { S.tip = false; tekenVast(); }, 8500);

    // Vegen: omhoog naar de tuin, omlaag naar de lucht
    var van = null;
    el.wereld.addEventListener('pointerdown', function (e) { van = [e.clientX, e.clientY]; });
    el.wereld.addEventListener('pointerup', function (e) {
      if (!van) return;
      var dx = e.clientX - van[0], dy = e.clientY - van[1]; van = null;
      if (Math.abs(dy) < 60 || Math.abs(dy) < Math.abs(dx)) return;
      var naar = dy < 0 ? 'tuin' : 'lucht';
      if (naar !== S.view) { S.view = naar; plaatsWereld(); tekenVast(); el.wereld.addEventListener('click', function stil(ev) { ev.stopPropagation(); el.wereld.removeEventListener('click', stil, true); }, true); }
    });

    // Slepen met de muis mag geen plaatje oppakken: dan komt het vegen niet aan
    document.addEventListener('dragstart', function (e) { e.preventDefault(); });
    // De eerste keer dat iemand een foto kiest: eerst uitleg wat er met de foto gebeurt
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || t.tagName !== 'INPUT' || t.type !== 'file' || P.fotoUitleg) return;
      e.preventDefault();
      S.fotoUitleg = { nr: Array.prototype.indexOf.call(document.querySelectorAll('input[type=file]'), t) }; teken(true);
    }, true);

    // Toets Escape sluit de bovenste laag
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (S.info) S.info = ''; else if (P.welkom) return; else if (S.pad) { S.pad = ''; S.padIn = ''; S.padVoor = null; } else if (S.menu) { S.menu = false; S.opnieuw = false; }
      else if (S.bewerk) { S.bewerk = ''; S.bf = null; } else if (S.stap) sluitSchrijven(); else if (S.dagboek && S.sprong) S.sprong = '';
      else if (S.dagboek) S.dagboek = false; else if (S.opgegraven) S.opgegraven = null; else if (S.open) sluitWolk(); else return;
      teken();
    });

    // Wat langer dan 30 dagen geleden is verwijderd, is voorgoed weg
    var nu = Date.now();
    Object.keys(P.weg).forEach(function (id) {
      if (nu - P.weg[id] < 30 * 864e5) return;
      P.momenten = P.momenten.filter(function (m) { return m.id !== id; });
      if (P.laatstWeg === id) P.laatstWeg = '';
    });
    Object.keys(P.delen).forEach(function (id) { if (P.delen[id].staat === 'wacht') wachtOpDelen(id); });
    // Elke dag een paar muntjes
    var dag = vandaag(), nieuweDag = P.dag && P.dag !== dag;
    S.eersteVandaag = P.dag !== dag;
    if (nieuweDag) P.munten += 3;
    P.dag = dag;
    // Eigen wolkjes van een vorig bezoek: nog in de lucht, of intussen weggedreven
    var weggedreven = P.wolken.some(function (w) { return nu - w.gemaakt >= LEVEN; });
    P.wolken = P.wolken.filter(function (w) { return nu - w.gemaakt < LEVEN; });
    bewaar();

    if (P.geluid) { // geluid mag pas na een aanraking beginnen
      var eerste = function () { document.removeEventListener('pointerdown', eerste); if (P.geluid) G.aan(); };
      document.addEventListener('pointerdown', eerste);
    }
    S.isNacht = nachtWaarde() > 0.5;
    maat();
    bouwDek(true);
    bouwTuin();
    zetTijd();
    P.wolken.forEach(function (w) { voegEigen(w, false); planWolk(w); });
    teken(true);
    if (weggedreven) bericht(T.wolk.weggedreven); else if (nieuweDag) bericht(T.wolk.nieuweDag);
    window.addEventListener('resize', maat);
    setInterval(zetTijd, 60000);
    // Wolken hangen eerst een tijd zacht heen en weer; pas daarna drijven ze weg. Alleen de tijd dat je rustig naar de lucht kijkt telt mee,
    // en wie terugkomt uit de tuin of het dagboek ziet ze altijd eerst nog een poos hangen.
    // Bij het eerste bezoek van de dag duurt het hangen één minuut, zodat je de wissel een keer meemaakt (besluit eigenaar, 7 december 2026).
    setInterval(function () {
      var HANGTIJD = S.eersteVandaag ? 60 : 120;
      if (!rustig() || S.vlaag) { S.dekRust = Math.min(S.dekRust || 0, HANGTIJD - 45); return; }
      S.dekRust = (S.dekRust || 0) + 5;
      if (S.dekRust >= HANGTIJD) { S.eersteVandaag = false; drijfUit(); }
    }, 5000);
  }

  document.addEventListener('DOMContentLoaded', start);
})();
