/* UzLeeder intro music — an original theme played with the Web Audio API (no audio file, nothing downloaded).
   Timed to the intro in script.js: key ticks while "UzLeeder / For Leaders" types, a whoosh as the brackets fold
   into the Λ, a warm chord + bell when the logo appears, a deep boom with shimmer on "SALAAM NEW ERA.", then a fade.
   Browsers only let sound start after the visitor interacts, so when autoplay is blocked a small "Sound" button on the
   intro starts it. The choice is remembered (localStorage "uzleeder_sound": "on" | "off"). */
(function () {
  "use strict";
  var KEY = "uzleeder_sound";
  var pref = function () { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } };
  var setPref = function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} };
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, master = null, t0 = 0, started = false, playing = false, eraDone = false, btn = null, introEl = null, nodes = [];

  function ensure() {
    if (ctx || !AC) return ctx;
    ctx = new AC();
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    master = ctx.createGain(); master.gain.value = 0;
    master.connect(comp); comp.connect(ctx.destination);
    return ctx;
  }
  function keep(n) { nodes.push(n); return n; }
  function noiseBuffer(sec) {
    var len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function env(g, at, peak, a, hold, rel) {
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + a);
    g.gain.setValueAtTime(peak, at + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, at + a + hold + rel);
  }
  function tone(type, freq, at, peak, a, hold, rel, detune) {
    var o = keep(ctx.createOscillator()), g = ctx.createGain();
    o.type = type; o.frequency.value = freq; if (detune) o.detune.value = detune;
    env(g, at, peak, a, hold, rel); o.connect(g); g.connect(master);
    o.start(at); o.stop(at + a + hold + rel + .05);
    return o;
  }
  function noise(at, dur, peak, type, f1, f2, q) {
    var s = keep(ctx.createBufferSource()), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuffer(dur + .1); f.type = type; f.Q.value = q || 1;
    f.frequency.setValueAtTime(f1, at); if (f2) f.frequency.exponentialRampToValueAtTime(f2, at + dur);
    env(g, at, peak, Math.min(.02, dur / 4), Math.max(0, dur - .2), .18);
    s.connect(f); f.connect(g); g.connect(master); s.start(at); s.stop(at + dur + .3);
  }
  // the theme, scheduled from "now"; `skip` = seconds of the intro that already went by (sound turned on late)
  function play(skip) {
    if (playing) return; playing = true;
    var now = ctx.currentTime, T = function (s) { return now + Math.max(0, s - skip); }, late = function (s) { return skip > s; };
    master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(master.gain.value, now); master.gain.linearRampToValueAtTime(.9, now + .25);
    // low drone: A1 + A2 under a soft filter
    [[55, "sine", .22], [110, "triangle", .07]].forEach(function (d) {
      var o = keep(ctx.createOscillator()), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = d[1]; o.frequency.value = d[0]; f.type = "lowpass"; f.frequency.value = 420;
      g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(d[2], now + 1.4);
      o.connect(f); f.connect(g); g.connect(master); o.start(now);
    });
    if (!late(1.9)) {
      for (var i = 0; i < 16; i++) { var at = .18 + i * .115; if (!late(at)) noise(T(at), .03, .05 + Math.random() * .03, "highpass", 3200 + Math.random() * 1500); }   // typing ticks
      noise(T(.1), 2.05, .045, "bandpass", 260, 2600, 1.4);                                                                                // rising air
    }
    if (!late(2.15)) noise(T(2.15), .7, .13, "bandpass", 2400, 260, 1.1);                                                                 // brackets fold: whoosh
    // logo: a warm A-minor(add9) chord + bell
    var c = T(late(2.8) ? skip : 2.8);
    [110, 164.81, 220, 261.63, 329.63, 493.88].forEach(function (f, k) {
      var f2 = ctx.createBiquadFilter(), g = ctx.createGain(); f2.type = "lowpass"; f2.frequency.value = 1300; f2.Q.value = .6;
      g.gain.setValueAtTime(0.0001, c); g.gain.exponentialRampToValueAtTime(.045 - k * .004, c + .6);
      [-7, 7].forEach(function (dt) { var o = keep(ctx.createOscillator()); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = dt; o.connect(f2); o.start(c); });
      f2.connect(g); g.connect(master);
    });
    tone("sine", 880, c + .05, .09, .01, .05, 2.2); tone("sine", 1318.5, c + .05, .035, .01, .02, 1.6); tone("sine", 1760, c + .12, .02, .01, .02, 1.2);
    if (eraDone) era(true);
  }
  // "SALAAM NEW ERA.": boom + shimmer
  function era(fromPlay) {
    eraDone = true; if (!playing || !ctx) return;
    if (fromPlay === true) return;  // turned on after the era moment: the chord is enough
    var n = ctx.currentTime, o = keep(ctx.createOscillator()), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(92, n); o.frequency.exponentialRampToValueAtTime(38, n + .7);
    env(g, n, .5, .008, .05, .9); o.connect(g); g.connect(master); o.start(n); o.stop(n + 1.1);
    noise(n, .5, .05, "highpass", 6000);
    [1760, 2637, 3520].forEach(function (f, k) { tone("sine", f, n + .06 * k, .025, .01, .02, 1.4 - k * .2); });
  }
  // fade out when the intro closes (the tail rings into the homepage)
  function stop() {
    if (!ctx || !master) return;
    var n = ctx.currentTime; master.gain.cancelScheduledValues(n); master.gain.setValueAtTime(master.gain.value, n); master.gain.linearRampToValueAtTime(0, n + 1.8);
    setTimeout(function () { nodes.forEach(function (x) { try { x.stop(); } catch (e) {} }); try { ctx.close(); } catch (e) {} ctx = null; }, 2100);
    if (btn) btn.remove();
  }
  function label(on) {
    if (!btn) return;
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", on ? "Turn intro sound off" : "Turn intro sound on");
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/>' + (on ? '<path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12"/>' : '<path d="m16 9 5 6m0-6-5 6"/>') + "</svg><span>" + (on ? "Sound on" : "Sound") + "</span>";
  }
  function toggle(e) {
    e.preventDefault(); e.stopPropagation();
    if (!ensure()) return;
    if (playing && master.gain.value > .01) {                     // turn off
      setPref("off"); var n = ctx.currentTime; master.gain.cancelScheduledValues(n); master.gain.setValueAtTime(master.gain.value, n); master.gain.linearRampToValueAtTime(0, n + .3); label(false); return;
    }
    setPref("on");
    ctx.resume().then(function () {
      if (playing) { var n = ctx.currentTime; master.gain.cancelScheduledValues(n); master.gain.linearRampToValueAtTime(.9, n + .3); }
      else play((performance.now() - t0) / 1000);
      label(true);
    });
  }
  window.uzIntroSound = {
    start: function (el) {
      if (started || !AC) return; started = true; introEl = el; t0 = performance.now();
      btn = document.createElement("button");
      btn.type = "button"; btn.className = "intro-sound";
      ["click", "pointerdown", "mousedown", "touchstart"].forEach(function (ev) { btn.addEventListener(ev, function (e) { e.stopPropagation(); if (ev === "click") toggle(e); }, { passive: ev === "touchstart" ? true : false }); });
      el.appendChild(btn); label(false);
      if (pref() === "off") return;
      ensure();
      // plays straight away where the browser allows it; otherwise it waits for the Sound button
      if (ctx.state === "running") { play(0); label(true); }
      else ctx.resume().then(function () { if (ctx && ctx.state === "running" && !playing) { play((performance.now() - t0) / 1000); label(true); } }).catch(function () {});
    },
    era: era,
    stop: stop
  };
})();
