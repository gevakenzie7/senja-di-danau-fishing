// Tiny original WebAudio sounds: cast whoosh, plop, bite ring, reel clicks,
// a warm major arpeggio when a fish lands in the basket. No audio files.
(function (global) {
  "use strict";
  let ctx = null;
  function ensure() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gain, slideTo) {
    const c = ensure(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    g.gain.setValueAtTime(gain || 0.12, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + dur);
  }
  function noise(dur, gain, filterFreq) {
    const c = ensure(); if (!c) return;
    const len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = filterFreq || 800;
    const g = c.createGain(); g.gain.value = gain || 0.15;
    src.connect(f); f.connect(g); g.connect(c.destination); src.start();
  }
  global.SND = {
    cast() { noise(0.35, 0.10, 1400); },
    plop() { tone(420, 0.18, "sine", 0.14, 140); noise(0.12, 0.06, 500); },
    nibble() { tone(880, 0.07, "triangle", 0.06); },
    bite() { tone(1320, 0.12, "triangle", 0.14); setTimeout(() => tone(1760, 0.16, "triangle", 0.14), 110); },
    hook() { tone(660, 0.1, "square", 0.05, 990); },
    reel() { noise(0.05, 0.05, 2600); },
    snap() { noise(0.2, 0.2, 3000); tone(220, 0.3, "sawtooth", 0.06, 90); },
    splash() { noise(0.4, 0.14, 700); },
    caught(rare) {
      const notes = rare ? [523, 659, 784, 1047, 1319] : [523, 659, 784];
      notes.forEach((n, i) => setTimeout(() => tone(n, 0.35, "triangle", 0.12), i * 120));
    },
    dusk() { [392, 330, 262].forEach((n, i) => setTimeout(() => tone(n, 0.6, "sine", 0.08), i * 260)); },
  };
})(typeof window !== "undefined" ? window : globalThis);
