/* Geluid, nagemaakt in code (Web Audio). In de echte app komen hier echte opnames.
   Alles is stil tot de gebruiker het geluid zelf aanzet in het menu. */
window.GELUID = (function () {
  'use strict';
  var a = null, isNacht = false;

  function ruis(ctx, seconden) {
    var buf = ctx.createBuffer(1, ctx.sampleRate * seconden, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function aan() {
    if (a) return true;
    try {
      var C = window.AudioContext || window.webkitAudioContext, ctx = new C(), buf = ruis(ctx, 3);
      // Wind: ruis door een laag filter, dat langzaam open en dicht gaat
      var bron = ctx.createBufferSource(); bron.buffer = buf; bron.loop = true;
      var filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 480;
      var volume = ctx.createGain(); volume.gain.value = 0.05;
      var golf = ctx.createOscillator(), golfDiepte = ctx.createGain(); golf.frequency.value = 0.07; golfDiepte.gain.value = 0.03;
      golf.connect(golfDiepte); golfDiepte.connect(volume.gain);
      var golf2 = ctx.createOscillator(), golf2Diepte = ctx.createGain(); golf2.frequency.value = 0.045; golf2Diepte.gain.value = 180;
      golf2.connect(golf2Diepte); golf2Diepte.connect(filter.frequency);
      bron.connect(filter); filter.connect(volume); volume.connect(ctx.destination);
      bron.start(); golf.start(); golf2.start();
      // Krekels: korte hoge piepjes, alleen 's nachts
      var krekel = ctx.createOscillator(), krekelVolume = ctx.createGain(); krekel.frequency.value = 4300; krekelVolume.gain.value = 0;
      krekel.connect(krekelVolume); krekelVolume.connect(ctx.destination); krekel.start();
      var klok = setInterval(function () {
        volume.gain.setTargetAtTime(isNacht ? 0.03 : 0.05, ctx.currentTime, 1.5);
        if (!isNacht || ctx.state !== 'running') return;
        var t = ctx.currentTime;
        for (var k = 0; k < 3; k++) { krekelVolume.gain.setValueAtTime(0.01, t + k * 0.09); krekelVolume.gain.setValueAtTime(0, t + k * 0.09 + 0.045); }
      }, 1100);
      a = { ctx: ctx, buf: buf, klok: klok };
      return true;
    } catch (e) { a = null; return false; }
  }

  function uit() {
    if (!a) return;
    clearInterval(a.klok);
    try { a.ctx.close(); } catch (e) {}
    a = null;
  }

  /* Kleine effecten: 'tik' (knop of wolkje), 'blad' (windvlaag, blaadje), 'papier' (bladzijde omslaan), 'schep' (aarde), 'donder' */
  function fx(soort) {
    if (!a || a.ctx.state !== 'running') return;
    try {
      var ctx = a.ctx, t = ctx.currentTime, g = ctx.createGain(); g.connect(ctx.destination);
      if (soort === 'tik') {
        var o = ctx.createOscillator();
        o.frequency.setValueAtTime(660, t); o.frequency.exponentialRampToValueAtTime(440, t + 0.08);
        g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        o.connect(g); o.start(t); o.stop(t + 0.13);
        return;
      }
      var n = ctx.createBufferSource(), f = ctx.createBiquadFilter(); n.buffer = a.buf; n.connect(f); f.connect(g);
      if (soort === 'donder') {
        f.type = 'lowpass'; f.frequency.setValueAtTime(160, t);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.15); g.gain.exponentialRampToValueAtTime(0.001, t + 1.9);
        n.start(t); n.stop(t + 2);
      } else if (soort === 'papier') {
        // Een bladzijde omslaan: eerst het optillen (kort, droog geritsel), dan het neerkomen (zachte veeg)
        f.type = 'highpass'; f.frequency.setValueAtTime(1700, t); f.frequency.exponentialRampToValueAtTime(3200, t + 0.2); f.frequency.exponentialRampToValueAtTime(1300, t + 0.5);
        var kromme = new Float32Array(48);
        for (var k = 0; k < 48; k++) { var x = k / 47, vorm = x < 0.45 ? Math.sin(Math.PI * x / 0.45) : 0.55 * Math.sin(Math.PI * (x - 0.45) / 0.55); kromme[k] = 0.0001 + 0.1 * vorm * (0.45 + 0.55 * Math.random()); }
        g.gain.setValueCurveAtTime(kromme, t, 0.5);
        n.start(t, Math.random() * 0.5); n.stop(t + 0.52);
      } else if (soort === 'blad') {
        f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(3800, t + 0.28);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.06); g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        n.start(t); n.stop(t + 0.36);
      } else {
        f.type = 'lowpass'; f.frequency.setValueAtTime(1400, t); f.frequency.exponentialRampToValueAtTime(260, t + 0.3);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.04); g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        n.start(t); n.stop(t + 0.45);
      }
    } catch (e) {}
  }

  /* Stil tijdens inspreken en voorlezen */
  function pauze(stil) {
    if (!a) return;
    try { if (stil) a.ctx.suspend(); else a.ctx.resume(); } catch (e) {}
  }

  return { aan: aan, uit: uit, fx: fx, pauze: pauze, nacht: function (n) { isNacht = n; } };
})();
