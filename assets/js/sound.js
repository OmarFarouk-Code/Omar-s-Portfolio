/* UI sounds, synthesized with Web Audio (no audio files).
   Loaded by site.js only after the visitor turns sound on. Browsers only allow
   audio after a click or key press on the page, so on a fresh page the sounds
   start with the first interaction. */
(function () {
  'use strict';
  var w = window, d = document, OF = w.OF || (w.OF = {});
  if (OF.sound) return;
  var FINE = w.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var ctx = null, master = null, noiseBuf = null, enabled = false, hum = null, last = {};

  var make = function () {
    if (ctx) return ctx;
    var AC = w.AudioContext || w.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.12;
    master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    var data = noiseBuf.getChannelData(0);
    for (var i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return ctx;
  };
  var unlock = function () {
    if (!enabled || d.hidden) return;
    if (make() && ctx.state !== 'running') ctx.resume();
  };
  var ready = function () { return enabled && ctx && ctx.state === 'running' && !d.hidden; };
  var limit = function (name, ms) {
    var now = performance.now();
    if (last[name] && now - last[name] < ms) return false;
    last[name] = now;
    return true;
  };

  var env = function (node, t, gain, dur) {
    node.gain.setValueAtTime(0.0001, t);
    node.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.008, dur / 4));
    node.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  };
  var tone = function (freq, dur, type, gain, freqEnd, delay) {
    var t = ctx.currentTime + (delay || 0);
    var o = ctx.createOscillator(), a = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    env(a, t, gain, dur);
    o.connect(a); a.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  };
  var noise = function (dur, ftype, f1, f2, gain, q, delay) {
    var t = ctx.currentTime + (delay || 0);
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain();
    s.buffer = noiseBuf;
    f.type = ftype; f.Q.value = q || 0.8;
    f.frequency.setValueAtTime(f1, t);
    if (f2 && f2 !== f1) f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    env(a, t, gain, dur);
    s.connect(f); f.connect(a); a.connect(master);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  };

  var sounds = {
    tick: function () { if (limit('tick', 45)) tone(2600, 0.03, 'sine', 0.3); },
    click: function () {
      if (!limit('click', 60)) return;
      noise(0.035, 'highpass', 2800, 2800, 0.5);
      tone(900, 0.045, 'triangle', 0.22, 480);
    },
    whoosh: function (o) {
      if (!limit('whoosh', 300)) return;
      var inward = !o || o.dir !== 'out';
      noise(0.32, 'bandpass', inward ? 380 : 2600, inward ? 2600 : 380, 0.9, 1.1);
    },
    'switch': function (o) {
      if (!limit('switch', 80)) return;
      var up = !o || o.on;
      noise(0.02, 'highpass', 3200, 3200, 0.45);
      tone(up ? 1300 : 950, 0.06, 'square', 0.08, up ? 1750 : 620, 0.012);
    },
    thud: function (o) {
      if (!limit('thud', 80)) return;
      var v = Math.max(0, Math.min(1, (o && o.v) || 0.4));
      tone(120 + v * 200 + Math.random() * 30, 0.1, 'sine', 0.15 + v * 0.5, 70);
      noise(0.025, 'lowpass', 1400, 1400, 0.12 + v * 0.25);
    },
    // Bug's voice: one short pitched blip per couple of typed letters
    chirp: function () {
      if (!limit('chirp', 50)) return;
      var f = 520 + Math.random() * 260;
      tone(f, 0.05, 'square', 0.07, f * (0.9 + Math.random() * 0.25));
    },
    ring: function () {
      clearInterval(ringTimer);
      ringOnce();
      ringTimer = setInterval(ringOnce, 2200);
    },
    hangup: function () {
      tone(480, 0.16, 'sine', 0.3, 360);
      tone(360, 0.22, 'sine', 0.26, 240, 0.18);
    },
    pop: function () {
      tone(620, 0.08, 'sine', 0.45, 1150);
      tone(1240, 0.12, 'sine', 0.28, 1760, 0.07);
    },
    'hum-start': function () {
      if (hum) return;
      var t = ctx.currentTime;
      var a = ctx.createGain(), f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 420;
      a.gain.setValueAtTime(0.0001, t);
      a.gain.exponentialRampToValueAtTime(0.22, t + 0.5);
      var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      o1.type = 'sawtooth'; o1.frequency.value = 55;
      o2.type = 'sine'; o2.frequency.value = 110.6;
      o1.connect(f); o2.connect(f); f.connect(a); a.connect(master);
      o1.start(t); o2.start(t);
      hum = { a: a, o: [o1, o2] };
    },
    'hum-stop': function () { stopHum(); }
  };
  // Phone ring for the "incoming call": two short warbles, repeated until ring-stop
  var ringTimer = 0;
  var ringOnce = function () {
    if (!ready()) return;
    [0, 0.42].forEach(function (dl) {
      for (var k = 0; k < 6; k++) tone(k % 2 ? 660 : 880, 0.05, 'sine', 0.16, null, dl + k * 0.05);
    });
  };
  var stopHum = function () {
    if (!hum || !ctx) { hum = null; return; }
    var t = ctx.currentTime, hh = hum;
    hh.a.gain.cancelScheduledValues(t);
    hh.a.gain.setValueAtTime(Math.max(hh.a.gain.value, 0.0001), t);
    hh.a.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    hh.o.forEach(function (o) { o.stop(t + 0.35); });
    hum = null;
  };

  OF.sfx = function (name, opts) {
    if (name === 'hum-stop') { if (ctx) stopHum(); return; }
    if (name === 'ring-stop') { clearInterval(ringTimer); ringTimer = 0; return; }
    if (!ready() || !sounds[name]) return;
    try { sounds[name](opts); } catch (e) {}
  };

  // Hover ticks (mouse only) and press clicks
  var HOVER = 'a[href], button, [role="button"], .work-row, .contact-row, [data-cursor]';
  var lastHover = null;
  if (FINE) {
    d.addEventListener('pointerover', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      var el = e.target.closest && e.target.closest(HOVER);
      if (el && el !== lastHover) OF.sfx('tick');
      lastHover = el;
    });
  }
  var isHome = function (p) { return p === '/' || p === '/index.html'; };
  d.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a[href], button, [role="button"]');
    if (!el || el.hasAttribute('data-sound') || el.hasAttribute('data-lights') || el.hasAttribute('data-blueprint')) return;
    if (el.tagName === 'A' && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
      try {
        var url = new URL(el.href, location.href);
        if (url.origin === location.origin && url.pathname !== location.pathname) {
          OF.sfx('whoosh', { dir: isHome(url.pathname) ? 'out' : 'in' });
          return;
        }
      } catch (x) {}
    }
    OF.sfx('click');
  }, true);

  d.addEventListener('pointerdown', unlock, true);
  d.addEventListener('keydown', unlock, true);
  d.addEventListener('visibilitychange', function () {
    if (!ctx) return;
    if (d.hidden) { stopHum(); ctx.suspend(); }
    else if (enabled) ctx.resume();
  });

  OF.sound = {
    enable: function (gesture) {
      enabled = true;
      if (gesture) unlock();
    },
    disable: function () {
      enabled = false;
      stopHum();
      if (ctx) ctx.suspend();
    }
  };
})();
