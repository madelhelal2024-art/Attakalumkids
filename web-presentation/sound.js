'use strict';
/* Sound for the presentation, made live in the browser with the Web Audio API.
   No recorded files and no music: sea, wind, birds, bubbles and animal voices are
   synthesised here, so there is no third-party licence to track (see CREDITS.md). */
window.Sound = (() => {
  let ctx = null, master, amb, sfx, duckGain, noise = {}, current = null, currentName = '';
  let muted = localStorage.getItem('tk-muted') === '1';
  const listeners = new Set();
  const R = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];

  function makeNoise(kind) {
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (kind === 'white') d[i] = w * 0.5;
        else if (kind === 'pink') {
          b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
          b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
          d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.09; b6 = w * 0.115926;
        } else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
      }
      // smooth the loop seam
      for (let i = 0; i < 2048; i++) { const k = i / 2048; d[len - 2048 + i] = d[len - 2048 + i] * (1 - k) + d[i] * k; }
    }
    return buf;
  }

  function init() {
    if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 1;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.01; comp.release.value = 0.25;
    master.connect(comp); comp.connect(ctx.destination);
    duckGain = ctx.createGain(); duckGain.connect(master);
    amb = ctx.createGain(); amb.gain.value = 0.9; amb.connect(duckGain);
    sfx = ctx.createGain(); sfx.gain.value = 0.9; sfx.connect(master);
    noise.white = makeNoise('white'); noise.pink = makeNoise('pink'); noise.brown = makeNoise('brown');
    if (currentName) { const n = currentName; currentName = ''; ambience(n); }
  }
  const ready = () => ctx && ctx.state === 'running';

  /* ---------- building blocks ---------- */
  function src(kind, out, rate = 1) {
    const s = ctx.createBufferSource(); s.buffer = noise[kind]; s.loop = true; s.playbackRate.value = rate;
    s.loopStart = R(0, 2); s.connect(out); s.start(0, R(0, 3)); return s;
  }
  function filt(type, f, q = 0.7) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
  function gain(v = 1) { const g = ctx.createGain(); g.gain.value = v; return g; }
  function pan(v) { if (!ctx.createStereoPanner) return gain(1); const p = ctx.createStereoPanner(); p.pan.value = v; return p; }
  function chain(...n) { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[0]; }
  function lfo(param, rate, depth, type = 'sine') {
    const o = ctx.createOscillator(), g = gain(depth); o.type = type; o.frequency.value = rate; o.connect(g); g.connect(param); o.start(); return o;
  }
  function env(g, t, a, peak, hold, rel) {
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel);
  }
  function curve(param, t, pts) { // pts: [[time, value], ...] relative
    param.cancelScheduledValues(t); param.setValueAtTime(pts[0][1], t + pts[0][0]);
    for (let i = 1; i < pts.length; i++) param.linearRampToValueAtTime(pts[i][1], t + pts[i][0]);
  }

  /* A simple source-filter voice: buzzy glottal source shaped by formant filters. */
  function voice({ t = ctx.currentTime, dur, f0, formants, vib = [5, 0.015], breath = 0.1, level = 0.5, attack = 0.05, release = 0.2,
    type = 'sawtooth', am = null, jitter = 0, openLP = null, out = sfx, pn = R(-0.4, 0.4) }) {
    const o = ctx.createOscillator(); o.type = type;
    curve(o.frequency, t, f0);
    const vibG = gain(0), vibO = ctx.createOscillator(); vibO.frequency.value = vib[0]; vibO.connect(vibG); vibG.connect(o.frequency);
    vibG.gain.setValueAtTime(f0[0][1] * vib[1], t);
    let jit = null; if (jitter) { const jg = gain(f0[0][1] * jitter * 4), jl = filt('lowpass', 30, 0.5); jg.connect(o.frequency); jl.connect(jg); jit = src('white', jl); }
    const mix = gain(1), lp = filt('lowpass', 5000, 0.5), amp = gain(0), p = pan(pn);
    const bank = formants.map(([fpts, q, g]) => {
      const b = filt('bandpass', Array.isArray(fpts) ? fpts[0][1] : fpts, q); if (Array.isArray(fpts)) curve(b.frequency, t, fpts);
      const bg = gain(g); o.connect(b); b.connect(bg); bg.connect(mix); return b;
    });
    let ns = null;
    if (breath) { const nb = filt('bandpass', 1800, 0.6), ng = gain(breath); nb.connect(ng); ng.connect(mix); ns = src('pink', nb); }
    if (openLP) curve(lp.frequency, t, openLP);
    chain(mix, lp, amp, p, out);
    if (am) { const a = gain(1 - am[1]); amp.disconnect(); chain(amp, a, p); const ao = ctx.createOscillator(); ao.frequency.value = am[0]; const ag = gain(am[1]); ao.connect(ag); ag.connect(a.gain); ao.start(t); ao.stop(t + dur + release + 0.1); }
    const hold = Math.max(0.01, dur - attack - release);
    env(amp, t, attack, level, hold, release);
    o.start(t); vibO.start(t); const end = t + dur + 0.2;
    o.stop(end); vibO.stop(end); if (ns) ns.stop(end); if (jit) jit.stop(end);
    return end;
  }
  function tone({ t = ctx.currentTime, f, dur, level = 0.2, type = 'sine', attack = 0.005, out = sfx, pn = 0, lp = 8000 }) {
    const o = ctx.createOscillator(); o.type = type; curve(o.frequency, t, f);
    const g = gain(0), p = pan(pn), l = filt('lowpass', lp, 0.5); chain(o, l, g, p, out);
    env(g, t, attack, level, Math.max(0.005, dur - attack - 0.04), 0.04); o.start(t); o.stop(t + dur + 0.1);
  }
  function burst({ t = ctx.currentTime, dur = 0.1, f = 3000, q = 1, type = 'bandpass', level = 0.1, out = sfx, pn = 0, kind = 'white', sweep = null }) {
    const s = ctx.createBufferSource(); s.buffer = noise[kind];
    const b = filt(type, f, q); if (sweep) curve(b.frequency, t, sweep);
    const g = gain(0), p = pan(pn); chain(s, b, g, p, out);
    env(g, t, Math.min(0.02, dur / 3), level, Math.max(0.005, dur * 0.3), dur * 0.6); s.start(t, R(0, 3)); s.stop(t + dur + 0.1);
  }

  /* ---------- animals and birds ---------- */
  const calls = {
    cow(t, deep = 1, out = sfx, level = 0.55) {
      const f = 118 * deep;
      voice({ t, out, dur: 1.35, f0: [[0, f * 0.92], [0.3, f * 1.08], [0.95, f], [1.35, f * 0.82]], vib: [4.5, 0.02], breath: 0.18, level, attack: 0.18, release: 0.4,
        formants: [[[[0, 260], [0.35, 560], [1.3, 470]], 4, 1.2], [[[0, 700], [0.35, 980], [1.3, 880]], 5, 0.7], [2450, 8, 0.15]],
        openLP: [[0, 380], [0.3, 2200], [1.35, 1500]] });
    },
    bull(t) { calls.cow(t, 0.78); },
    sheep(t, high = 1, out = sfx, level = 0.45) {
      const f = 265 * high;
      voice({ t, out, dur: 0.95, f0: [[0, f * 1.05], [0.15, f], [0.95, f * 0.9]], vib: [7.5, 0.045], breath: 0.15, level, attack: 0.03, release: 0.3,
        am: [7.5, 0.55], formants: [[760, 5, 1.2], [1250, 6, 0.8], [2650, 8, 0.25]], openLP: [[0, 700], [0.07, 3200], [0.95, 2600]] });
    },
    goat(t) { calls.sheep(t, 1.3); },
    duck(t) {
      for (let i = 0; i < 3; i++) {
        const s = t + i * R(0.22, 0.3), f = R(230, 260);
        voice({ t: s, dur: 0.17, f0: [[0, f], [0.17, f * 0.78]], vib: [30, 0.02], breath: 0.35, level: 0.5, attack: 0.01, release: 0.07,
          formants: [[950, 9, 1.4], [1550, 9, 1.0], [2700, 7, 0.4]] });
      }
    },
    cat(t) {
      voice({ t, dur: 0.8, f0: [[0, 470], [0.28, 760], [0.8, 500]], vib: [6, 0.02], breath: 0.12, level: 0.42, attack: 0.07, release: 0.25, type: 'sawtooth',
        formants: [[[[0, 420], [0.3, 950], [0.8, 560]], 5, 1.1], [[[0, 2300], [0.3, 1500], [0.8, 1250]], 6, 0.6]], openLP: [[0, 700], [0.15, 4200], [0.8, 3000]] });
    },
    camel(t) {
      voice({ t, dur: 1.2, f0: [[0, 78], [0.5, 92], [1.2, 66]], vib: [11, 0.12], jitter: 0.08, breath: 0.6, level: 0.55, attack: 0.12, release: 0.35, am: [13, 0.4],
        formants: [[420, 3, 1.2], [920, 4, 0.7], [2300, 6, 0.2]] });
    },
    rabbit(t) { for (let i = 0; i < 4; i++) burst({ t: t + i * 0.12, dur: 0.07, f: 3000, q: 1.4, level: 1.2, kind: 'white' }); tone({ t: t + 0.55, f: [[0, 520], [0.09, 900]], dur: 0.1, level: 0.2 }); },
    ladybug(t) {
      const p = ctx.createStereoPanner ? ctx.createStereoPanner() : gain(1); p.connect(sfx); if (p.pan) curve(p.pan, t, [[0, -0.6], [0.8, 0.6]]);
      voice({ t, dur: 0.85, f0: [[0, 180], [0.4, 235], [0.85, 175]], vib: [35, 0.04], breath: 0.1, level: 0.3, attack: 0.15, release: 0.3, am: [32, 0.5],
        formants: [[900, 1.5, 1], [2200, 3, 0.4]], out: p, pn: 0 });
    },
    parrot(t) {
      for (let i = 0; i < 2; i++) voice({ t: t + i * 0.34, dur: 0.26, f0: [[0, 760], [0.08, 1080], [0.26, 650]], vib: [55, 0.07], jitter: 0.05, breath: 0.45, level: 0.35,
        attack: 0.015, release: 0.09, formants: [[1250, 3, 1.1], [2600, 4, 0.7]] });
    },
    monkey(t) {
      const syl = [[440, 'oo'], [520, 'oo'], [660, 'aa'], [720, 'aa'], [680, 'aa']];
      syl.forEach(([f, v], i) => voice({ t: t + i * 0.2, dur: 0.15, f0: [[0, f * 0.9], [0.06, f * 1.1], [0.15, f]], vib: [8, 0.03], breath: 0.2, level: 0.4, attack: 0.02, release: 0.06,
        formants: v === 'oo' ? [[360, 6, 1.2], [820, 7, 0.6]] : [[860, 5, 1.2], [1320, 6, 0.7]] }));
    },
    hoopoe(t, level = 0.4, out = sfx, pn = R(-0.3, 0.3)) {
      for (let i = 0; i < 3; i++) tone({ t: t + i * 0.3, f: [[0, 530], [0.12, 490]], dur: 0.13, level, attack: 0.03, out, pn, lp: 1200 });
    },
    chirp(t, level = 0.4, out = sfx, pn = R(-0.5, 0.5)) {
      const base = R(2800, 3600), n = Math.floor(R(2, 5));
      for (let i = 0; i < n; i++) tone({ t: t + i * R(0.07, 0.11), f: [[0, base], [0.05, base * R(1.25, 1.45)]], dur: 0.055, level, out, pn });
    },
    trill(t, level = 0.3, out = sfx, pn = R(-0.6, 0.6)) {
      const o = ctx.createOscillator(), g = gain(0), p = pan(pn); o.frequency.value = R(2600, 3400); lfo(o.frequency, R(18, 26), R(250, 450));
      chain(o, g, p, out); env(g, t, 0.03, level, R(0.25, 0.5), 0.08); o.start(t); o.stop(t + 0.8);
    },
    whistle(t, level = 0.32, out = sfx, pn = R(-0.6, 0.6)) {
      const f = R(2600, 3300); tone({ t, f: [[0, f], [0.18, f * 1.1]], dur: 0.18, level, out, pn }); tone({ t: t + 0.24, f: [[0, f * 1.05], [0.3, f * 0.75]], dur: 0.3, level, out, pn });
    },
    gull(t, level = 0.08, out = sfx, pn = R(-0.7, 0.7)) {
      const n = Math.floor(R(2, 4));
      for (let i = 0; i < n; i++) voice({ t: t + i * R(0.28, 0.36), dur: 0.24, f0: [[0, 1350], [0.06, 1550], [0.24, 900]], vib: [28, 0.03], breath: 0.25, level, attack: 0.02, release: 0.09,
        formants: [[1700, 2.5, 1], [3100, 4, 0.4]], out, pn });
    },
    bubble(t, level = 0.08, out = sfx, pn = R(-0.5, 0.5)) {
      const f = R(320, 900), d = R(0.04, 0.09); tone({ t, f: [[0, f], [d, f * R(2, 2.8)]], dur: d, level, out, pn, attack: 0.003 });
    }
  };

  /* ---------- small interface sounds ---------- */
  const ui = {
    whoosh(dir = 1) { if (!ready()) return; const t = ctx.currentTime; burst({ t, dur: 0.45, f: 800, q: 0.9, level: 0.07, kind: 'pink', sweep: dir > 0 ? [[0, 500], [0.45, 2600]] : [[0, 2600], [0.45, 500]], pn: dir > 0 ? -0.3 : 0.3 }); },
    zoom() { if (!ready()) return; const t = ctx.currentTime; burst({ t, dur: 0.6, f: 600, q: 1.2, level: 0.09, kind: 'pink', sweep: [[0, 300], [0.6, 3200]] }); },
    pop() { if (!ready()) return; const t = ctx.currentTime; tone({ t, f: [[0, 700], [0.08, 240]], dur: 0.09, level: 0.22 }); burst({ t, dur: 0.03, f: 4000, level: 0.05 }); },
    boing() { if (!ready()) return; const t = ctx.currentTime; const o = ctx.createOscillator(), g = gain(0); curve(o.frequency, t, [[0, 170], [0.12, 520], [0.5, 380]]); lfo(o.frequency, 14, 40); chain(o, g, sfx); env(g, t, 0.01, 0.18, 0.15, 0.35); o.start(t); o.stop(t + 0.6); },
    sparkle() { if (!ready()) return; const t = ctx.currentTime; for (let i = 0; i < 6; i++) burst({ t: t + i * R(0.04, 0.08), dur: 0.08, f: R(6000, 9000), q: 3, level: R(0.03, 0.06), pn: R(-0.6, 0.6) }); },
    start() { if (!ready()) return; ui.zoom(); setTimeout(ui.sparkle, 250); }
  };

  /* ---------- ambient beds ---------- */
  function timer(fn, min, max, first = null) {
    let id = 0, alive = true;
    const loop = () => { if (!alive) return; try { fn(); } catch (e) { } id = setTimeout(loop, R(min, max) * 1000); };
    id = setTimeout(loop, (first ?? R(min, max)) * 1000);
    return () => { alive = false; clearTimeout(id); };
  }
  function swell(g, lp, base, peak, lpBase, lpPeak) { // one wave every 5-9 s
    let alive = true, id = 0;
    const go = () => {
      if (!alive) return; const t = ctx.currentTime, d = R(5, 9), up = d * R(0.35, 0.45);
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(peak * R(0.7, 1), t + up); g.gain.linearRampToValueAtTime(base, t + d);
      if (lp) { lp.frequency.cancelScheduledValues(t); lp.frequency.setValueAtTime(lp.frequency.value, t); lp.frequency.linearRampToValueAtTime(lpPeak, t + up); lp.frequency.linearRampToValueAtTime(lpBase, t + d); }
      id = setTimeout(go, d * 1000);
    };
    go(); return () => { alive = false; clearTimeout(id); };
  }
  const beds = {
    island(out) {
      const stops = [];
      const wl = filt('lowpass', 500, 0.4), wg = gain(0.12); src('brown', wl); chain(wl, wg, out); stops.push(swell(wg, wl, 0.1, 0.5, 380, 1300));
      const fh = filt('highpass', 2600, 0.4), fl = filt('lowpass', 7000, 0.3), fg = gain(0.01); src('pink', fh); chain(fh, fl, fg, out); stops.push(swell(fg, null, 0.008, 0.06));
      const wind = filt('bandpass', 420, 0.5), wig = gain(0.025); src('pink', wind, 0.9); chain(wind, wig, out); lfo(wig.gain, 0.07, 0.015);
      stops.push(timer(() => calls.gull(ctx.currentTime, R(0.04, 0.08), out), 7, 15, 2.5));
      return stops;
    },
    farm(out) {
      const stops = [];
      const br = filt('bandpass', 650, 0.6), bg = gain(0.07); src('pink', br); chain(br, bg, out); lfo(bg.gain, 0.09, 0.03);
      const lv = filt('highpass', 4200, 0.5), lg = gain(0.006); src('white', lv); chain(lv, lg, out); lfo(lg.gain, 0.23, 0.005);
      stops.push(timer(() => { const k = Math.random(); const t = ctx.currentTime; if (k < 0.5) calls.chirp(t, R(0.12, 0.22), out); else if (k < 0.8) calls.trill(t, R(0.08, 0.15), out); else calls.whistle(t, R(0.1, 0.16), out); }, 1.2, 4.5, 0.6));
      stops.push(timer(() => { const far = filt('lowpass', 900, 0.5), fg = gain(1); chain(far, fg, out); const t = ctx.currentTime; if (Math.random() < 0.6) calls.cow(t, 1, far, 0.12); else calls.sheep(t, 1, far, 0.1); setTimeout(() => far.disconnect(), 3000); }, 22, 40, 9));
      stops.push(timer(() => calls.hoopoe(ctx.currentTime, 0.12, out), 18, 32, 5));
      return stops;
    },
    meadow(out) {
      const stops = [];
      const br = filt('bandpass', 700, 0.6), bg = gain(0.06); src('pink', br); chain(br, bg, out); lfo(bg.gain, 0.08, 0.025);
      stops.push(timer(() => { const t = ctx.currentTime; (Math.random() < 0.6 ? calls.chirp : calls.whistle)(t, R(0.1, 0.18), out); }, 2, 6, 1));
      return stops;
    },
    space(out) {
      const stops = [];
      const rl = filt('lowpass', 160, 0.5), rg = gain(0.12); src('brown', rl, 0.7); chain(rl, rg, out); lfo(rg.gain, 0.05, 0.05);
      const cw = filt('bandpass', 700, 1.2), cg = gain(0.02); src('pink', cw); chain(cw, cg, out); lfo(cw.frequency, 0.04, 450);
      stops.push(timer(() => { const t = ctx.currentTime, n = Math.random() < 0.3 ? 3 : 1; for (let i = 0; i < n; i++) burst({ t: t + i * 0.09, dur: 0.14, f: R(6500, 9500), q: 4, level: R(0.02, 0.045), pn: R(-0.8, 0.8), out }); }, 0.8, 2.8, 0.4));
      return stops;
    },
    sea(out) {
      const stops = [];
      const rl = filt('lowpass', 260, 0.5), rg = gain(0.2); src('brown', rl); chain(rl, rg, out); lfo(rg.gain, 0.08, 0.07);
      const hl = filt('bandpass', 500, 0.7), hg = gain(0.03); src('pink', hl, 0.8); chain(hl, hg, out); lfo(hl.frequency, 0.05, 200);
      stops.push(timer(() => { const t = ctx.currentTime, n = Math.floor(R(2, 8)), pn = R(-0.7, 0.7); for (let i = 0; i < n; i++) calls.bubble(t + i * R(0.03, 0.09), R(0.03, 0.07), out, pn); }, 0.4, 2.2, 0.3));
      return stops;
    }
  };

  function ambience(name) {
    if (name === currentName) return;
    currentName = name || '';
    if (!ctx) return;
    const t = ctx.currentTime;
    if (current) { const c = current; c.g.gain.cancelScheduledValues(t); c.g.gain.setValueAtTime(c.g.gain.value, t); c.g.gain.linearRampToValueAtTime(0, t + 1.2); c.stops.forEach(s => s()); setTimeout(() => c.g.disconnect(), 1500); current = null; }
    if (!name || !beds[name]) return;
    const g = gain(0); g.connect(amb); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 1.8);
    current = { g, stops: beds[name](g) || [] };
  }
  function call(name) { if (!ready() || !calls[name]) return; calls[name](ctx.currentTime + 0.01); }
  function duck(on) { if (!ctx) return; const t = ctx.currentTime; duckGain.gain.cancelScheduledValues(t); duckGain.gain.setValueAtTime(duckGain.gain.value, t); duckGain.gain.linearRampToValueAtTime(on ? 0.12 : 1, t + 0.5); }
  function setMuted(m) {
    muted = m; localStorage.setItem('tk-muted', m ? '1' : '0');
    if (ctx) { const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(m ? 0 : 1, t + 0.3); }
    listeners.forEach(f => f(m));
  }
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (!muted) ctx.resume(); });
  return { init, ambience, call, ui, duck, setMuted, get muted() { return muted; }, onMute: f => listeners.add(f), get ready() { return ready(); }, _calls: calls, get ctx() { return ctx; } };
})();
