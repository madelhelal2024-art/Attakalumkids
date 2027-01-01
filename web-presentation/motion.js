'use strict';
/* Living scenes: moving layers, weather, water and tap-to-hear animals on top of the approved slide art. */
window.Motion = (() => {
  const W = 1600, H = 900, TAU = Math.PI * 2;
  const R = (a, b) => a + Math.random() * (b - a);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let parts = null, partsReady = fetch('scenes/parts.json').then(r => r.json()).then(j => (parts = j)).catch(() => (parts = {}));
  let live = null, raf = 0, last = 0, seq = 0;
  const imgCache = new Map();

  function loadImg(src) {
    if (imgCache.has(src)) return imgCache.get(src);
    const p = new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
    imgCache.set(src, p); return p;
  }
  const pct = (v, total) => (100 * v / total) + '%';
  function place(el, [x, y, w, h]) { Object.assign(el.style, { left: pct(x, W), top: pct(y, H), width: pct(w, W), height: pct(h, H) }); }

  /* ---------- canvas effects ---------- */
  function cloudSprite() {
    const c = document.createElement('canvas'); c.width = 260; c.height = 120; const g = c.getContext('2d');
    const puffs = Array.from({ length: 7 }, (_, i) => [40 + i * 30 + R(-8, 8), 70 + R(-18, 8) - Math.sin(i / 6 * Math.PI) * 22, R(26, 42)]);
    for (const [x, y, r] of puffs) { const rg = g.createRadialGradient(x, y, r * 0.2, x, y, r); rg.addColorStop(0, 'rgba(255,255,255,.95)'); rg.addColorStop(0.6, 'rgba(255,255,255,.75)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    return c;
  }
  function star4(ctx, x, y, r, a, color) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(0, 0, r, 0); ctx.quadraticCurveTo(0, 0, 0, r); ctx.quadraticCurveTo(0, 0, -r, 0); ctx.quadraticCurveTo(0, 0, 0, -r); ctx.fill();
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.2); g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.globalAlpha = a * 0.5; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.2, 0, TAU); ctx.fill(); ctx.restore();
  }
  function alphaPoints(img, step = 6) {
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data, pts = [];
    for (let y = 0; y < c.height; y += step) for (let x = 0; x < c.width; x += step) if (d[(y * c.width + x) * 4 + 3] > 200) pts.push([x, y]);
    return pts;
  }

  const FX = {
    async clouds(o, L) {
      const p = L.part(o.mask), mask = p ? await loadImg(p.src) : null, box = p ? p.box : [0, 0, W, 400];
      const off = document.createElement('canvas'), g = off.getContext('2d'); const sprites = [cloudSprite(), cloudSprite(), cloudSprite()];
      const cl = Array.from({ length: o.n }, () => ({ x: R(box[0] - 150, box[0] + box[2]), y: R(o.y[0], o.y[1]), s: R(o.scale[0], o.scale[1]), v: R(o.speed[0], o.speed[1]), a: R(0.55, 0.9), i: Math.floor(R(0, 3)) }));
      return (ctx, t, dt) => {
        const k = L.k, ow = Math.ceil(box[2] * k), oh = Math.ceil(box[3] * k);
        if (off.width !== ow || off.height !== oh) { off.width = ow; off.height = oh; } else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, ow, oh); }
        g.setTransform(k, 0, 0, k, -box[0] * k, -box[1] * k);
        for (const c of cl) {
          c.x += c.v * dt; if (c.x > box[0] + box[2] + 20) { c.x = box[0] - 260 * c.s - R(0, 120); c.y = R(o.y[0], o.y[1]); }
          g.globalAlpha = c.a; g.drawImage(sprites[c.i], c.x, c.y, 260 * c.s, 120 * c.s);
        }
        if (mask) { g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, box[0], box[1], box[2], box[3]); g.globalCompositeOperation = 'source-over'; }
        ctx.drawImage(off, box[0], box[1], box[2], box[3]);
      };
    },
    gulls(o) {
      const [x, y, w, h] = o.region;
      const mk = first => ({ x: first ? R(x, x + w) : x - 30, y: R(y, y + h), s: R(7, 13), v: R(22, 38), ph: R(0, TAU), f: R(5, 7), wait: first ? 0 : R(2, 9) });
      const gs = Array.from({ length: o.n }, () => mk(true));
      return (ctx, t, dt) => {
        ctx.save(); ctx.beginPath(); ctx.rect(x - 40, y - 30, w + 80, h + 60); ctx.clip();
        for (let i = 0; i < gs.length; i++) {
          const b = gs[i]; if (b.wait > 0) { b.wait -= dt; continue; }
          b.x += b.v * dt; const yy = b.y + Math.sin(t * 0.7 + b.ph) * 6; if (b.x > x + w + 30) { gs[i] = mk(false); continue; }
          const flap = Math.sin(t * b.f + b.ph), s = b.s;
          ctx.strokeStyle = 'rgba(60,70,80,.75)'; ctx.lineWidth = Math.max(1.2, s * 0.16); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(b.x - s, yy - flap * s * 0.55); ctx.quadraticCurveTo(b.x - s * 0.45, yy - s * 0.35 - flap * s * 0.2, b.x, yy);
          ctx.quadraticCurveTo(b.x + s * 0.45, yy - s * 0.35 - flap * s * 0.2, b.x + s, yy - flap * s * 0.55); ctx.stroke();
        }
        ctx.restore();
      };
    },
    async ripple(o, L) {
      const p = L.part(o.part); if (!p) return null; const img = await loadImg(p.src); const [bx, by, bw, bh] = p.box;
      const pts = alphaPoints(img, 5); const gl = Array.from({ length: o.glints || 0 }, () => ({ p: pts[Math.floor(R(0, pts.length))] || [0, 0], ph: R(0, TAU), sp: R(1.2, 2.4), r: R(3, 6) }));
      return (ctx, t) => {
        for (let yy = 0; yy < bh; yy += 2) {
          const dx = Math.sin(t * 1.7 + yy * 0.16) * o.amp * (0.5 + yy / bh) + Math.sin(t * 0.9 + yy * 0.05) * o.amp * 0.5;
          ctx.drawImage(img, 0, yy, bw, 2, bx + dx, by + yy, bw, 2);
        }
        for (const g of gl) { const a = Math.max(0, Math.sin(t * g.sp + g.ph)); if (a > 0.05) star4(ctx, bx + g.p[0], by + g.p[1], g.r * a, a * 0.95, '#ffffff'); else if (Math.random() < 0.01) g.p = pts[Math.floor(R(0, pts.length))] || g.p; }
      };
    },
    sun(o) {
      const [x, y] = o.at;
      return (ctx, t) => {
        const pulse = 0.5 + 0.5 * Math.sin(t * 0.9);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(x, y, 4, x, y, o.r * (1 + 0.08 * pulse)); g.addColorStop(0, `rgba(255,250,220,${0.35 + 0.15 * pulse})`); g.addColorStop(1, 'rgba(255,240,200,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, o.r * 1.1, 0, TAU); ctx.fill();
        ctx.translate(x, y); ctx.rotate(t * 0.05);
        for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); const rg = ctx.createLinearGradient(0, 0, o.r * 1.5, 0); rg.addColorStop(0, `rgba(255,248,210,${0.1 + 0.05 * pulse})`); rg.addColorStop(1, 'rgba(255,248,210,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(o.r * 1.5, -6); ctx.lineTo(o.r * 1.5, 6); ctx.fill(); }
        ctx.restore();
      };
    },
    rays(o) {
      const [rx, ry, rw, rh] = o.region, [fx, fy] = o.from;
      const beams = Array.from({ length: 6 }, (_, i) => ({ a: o.spread[0] + (o.spread[1] - o.spread[0]) * (i + 0.5) / 6 + R(-0.05, 0.05), w: R(0.03, 0.07), ph: R(0, TAU), sp: R(0.15, 0.35) }));
      return (ctx, t) => {
        ctx.save(); ctx.beginPath(); ctx.rect(rx, ry, rw, rh); ctx.clip(); ctx.globalCompositeOperation = 'screen';
        const len = 1500;
        for (const b of beams) {
          const a = b.a + Math.sin(t * b.sp + b.ph) * 0.03, al = o.alpha * (0.55 + 0.45 * Math.sin(t * b.sp * 1.7 + b.ph));
          const g = ctx.createLinearGradient(fx, fy, fx + Math.cos(a) * len, fy + Math.sin(a) * len); g.addColorStop(0, `rgba(${o.color},${al})`); g.addColorStop(0.7, `rgba(${o.color},${al * 0.35})`); g.addColorStop(1, `rgba(${o.color},0)`);
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(a - b.w) * len, fy + Math.sin(a - b.w) * len); ctx.lineTo(fx + Math.cos(a + b.w) * len, fy + Math.sin(a + b.w) * len); ctx.fill();
        }
        // fade the light out before the text panel
        ctx.globalCompositeOperation = 'destination-out'; const f = ctx.createLinearGradient(rx + rw - 90, 0, rx + rw, 0); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = f; ctx.fillRect(rx + rw - 90, ry, 90, rh);
        ctx.restore();
      };
    },
    leaves(o) {
      const [x, y, w, h] = o.region, fall = o.fall || 900;
      const mk = first => ({ x: R(x, x + w), y: first ? R(y, y + fall) : y - 20, v: R(18, 34), sw: R(14, 30), ph: R(0, TAU), r: R(0, TAU), vr: R(-1.5, 1.5), s: R(7, 12), c: Math.random() < 0.5 ? ['#8dc63f', '#5c9e2e'] : ['#e8c547', '#b9932a'] });
      const ls = Array.from({ length: o.n }, () => mk(true));
      return (ctx, t, dt) => {
        for (let i = 0; i < ls.length; i++) {
          const l = ls[i]; l.y += l.v * dt; l.r += l.vr * dt; if (l.y > y + fall) { ls[i] = mk(false); continue; }
          const xx = l.x + Math.sin(t * 1.1 + l.ph) * l.sw; ctx.save(); ctx.translate(xx, l.y); ctx.rotate(l.r + Math.sin(t * 2 + l.ph) * 0.5); ctx.scale(1, Math.abs(Math.cos(t * 1.6 + l.ph)) * 0.6 + 0.4);
          const g = ctx.createLinearGradient(-l.s, 0, l.s, 0); g.addColorStop(0, l.c[0]); g.addColorStop(1, l.c[1]); ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(-l.s, 0); ctx.quadraticCurveTo(0, -l.s * 0.7, l.s, 0); ctx.quadraticCurveTo(0, l.s * 0.7, -l.s, 0); ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-l.s, 0); ctx.lineTo(l.s, 0); ctx.stroke(); ctx.restore();
        }
      };
    },
    butterflies(o) {
      const [x, y, w, h] = o.region, cols = [['#ff9f1c', '#ffbf69'], ['#4cc9f0', '#a0e7ff'], ['#f7d046', '#fff1a8'], ['#ff6fae', '#ffc2dd']];
      const bs = Array.from({ length: o.n }, (_, i) => ({ x: R(x, x + w), y: R(y, y + h), a: R(0, TAU), v: R(26, 40), ph: R(0, TAU), c: cols[i % cols.length], s: R(9, 13) }));
      return (ctx, t, dt) => {
        for (const b of bs) {
          b.a += (Math.sin(t * 0.8 + b.ph) * 1.6 + Math.sin(t * 2.3 + b.ph * 2) * 0.8) * dt;
          const cx = x + w / 2, cy = y + h / 2; const pull = Math.atan2(cy - b.y, cx - b.x); if (b.x < x || b.x > x + w || b.y < y || b.y > y + h) b.a += Math.sin(pull - b.a) * 2.5 * dt;
          b.x += Math.cos(b.a) * b.v * dt; b.y += Math.sin(b.a) * b.v * dt + Math.sin(t * 6 + b.ph) * 0.4;
          const flap = Math.abs(Math.sin(t * 14 + b.ph)) * 0.8 + 0.2, s = b.s;
          ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a + Math.PI / 2);
          for (const side of [-1, 1]) {
            ctx.save(); ctx.scale(side * flap, 1);
            const g = ctx.createRadialGradient(s * 0.3, -s * 0.2, 1, s * 0.5, 0, s); g.addColorStop(0, b.c[1]); g.addColorStop(1, b.c[0]); ctx.fillStyle = g;
            ctx.beginPath(); ctx.ellipse(s * 0.55, -s * 0.35, s * 0.6, s * 0.5, 0.5, 0, TAU); ctx.fill();
            ctx.beginPath(); ctx.ellipse(s * 0.4, s * 0.35, s * 0.4, s * 0.35, -0.4, 0, TAU); ctx.fill(); ctx.restore();
          }
          ctx.fillStyle = '#4a3428'; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.12, s * 0.6, 0, 0, TAU); ctx.fill(); ctx.restore();
        }
      };
    },
    twinkles(o) {
      const [x, y, w, h] = o.region, avoid = o.avoid || [];
      const spot = () => { for (let k = 0; k < 20; k++) { const p = [R(x, x + w), R(y, y + h)]; if (!avoid.some(([ax, ay, aw, ah]) => p[0] > ax && p[0] < ax + aw && p[1] > ay && p[1] < ay + ah)) return p; } return [x, y]; };
      const ts = Array.from({ length: o.n }, () => ({ p: spot(), ph: R(0, TAU), sp: R(0.8, 1.8), r: R(3, 8) }));
      return (ctx, t) => {
        for (const s of ts) { const a = Math.sin(t * s.sp + s.ph); if (a > 0) star4(ctx, s.p[0], s.p[1], s.r * (0.5 + a * 0.5), a, o.color); else if (a < -0.98) s.p = spot(); }
      };
    },
    shooting(o) {
      const [x, y, w, h] = o.region; let s = null, wait = R(2, 5);
      return (ctx, t, dt) => {
        if (!s) { wait -= dt; if (wait <= 0) s = { x: R(x + w * 0.3, x + w), y: R(y, y + h * 0.5), life: 0, dur: R(0.8, 1.2), vx: -R(380, 520), vy: R(120, 200) }; return; }
        s.life += dt; const k = s.life / s.dur; if (k >= 1) { s = null; wait = R(4, 9); return; }
        const hx = s.x + s.vx * s.life, hy = s.y + s.vy * s.life, tx = hx - s.vx * 0.18, ty = hy - s.vy * 0.18, a = Math.sin(k * Math.PI);
        const g = ctx.createLinearGradient(hx, hy, tx, ty); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = g; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke(); star4(ctx, hx, hy, 6, a, '#fffbe6');
      };
    },
    bubbles(o) {
      const [x, y, w, h] = o.region;
      const mk = first => { const src = o.sources && Math.random() < 0.55 ? o.sources[Math.floor(R(0, o.sources.length))] : [R(x, x + w), y + h]; return { x: src[0] + R(-6, 6), y: first ? R(y, y + h) : src[1], r: R(2, 7), v: R(30, 60), ph: R(0, TAU), top: R(y, y + h * 0.4) }; };
      const bs = Array.from({ length: o.n }, () => mk(true));
      return (ctx, t, dt) => {
        for (let i = 0; i < bs.length; i++) {
          const b = bs[i]; b.y -= b.v * dt; if (b.y < b.top) { bs[i] = mk(false); continue; }
          const xx = b.x + Math.sin(t * 3 + b.ph) * 3;
          ctx.save(); ctx.globalAlpha = 0.75; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.1; ctx.fillStyle = 'rgba(200,240,255,.18)';
          ctx.beginPath(); ctx.arc(xx, b.y, b.r, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(xx - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.25, 0, TAU); ctx.fill(); ctx.restore();
        }
      };
    },
    fish(o) {
      const cols = ['#ff8c42', '#ffd23f', '#3bceac', '#ff6f91', '#7b9cff'];
      const mk = first => { const lane = o.lanes[Math.floor(R(0, o.lanes.length))], dir = Math.random() < 0.5 ? 1 : -1; return { dir, x: first ? R(o.x[0], o.x[1]) : (dir > 0 ? o.x[0] : o.x[1]), y: R(lane[0], lane[1]), s: R(9, 16), v: R(20, 38), c: cols[Math.floor(R(0, cols.length))], ph: R(0, TAU) }; };
      const fs = Array.from({ length: o.n }, () => mk(true));
      return (ctx, t, dt) => {
        for (let i = 0; i < fs.length; i++) {
          const f = fs[i]; f.x += f.dir * f.v * dt; if (f.x > o.x[1] + 30 || f.x < o.x[0] - 30) { fs[i] = mk(false); continue; }
          const s = f.s, wag = Math.sin(t * 9 + f.ph) * 0.35, yy = f.y + Math.sin(t * 1.3 + f.ph) * 4;
          ctx.save(); ctx.translate(f.x, yy); ctx.scale(f.dir, 1); ctx.globalAlpha = 0.9;
          ctx.fillStyle = f.c; ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.55, 0, 0, TAU); ctx.fill();
          ctx.save(); ctx.translate(-s * 0.9, 0); ctx.rotate(wag); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-s * 0.7, -s * 0.5); ctx.lineTo(-s * 0.7, s * 0.5); ctx.closePath(); ctx.fill(); ctx.restore();
          ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(s * 0.1, -s * 0.18, s * 0.55, s * 0.18, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s * 0.55, -s * 0.1, s * 0.16, 0, TAU); ctx.fill(); ctx.fillStyle = '#1b2a33'; ctx.beginPath(); ctx.arc(s * 0.6, -s * 0.1, s * 0.08, 0, TAU); ctx.fill();
          ctx.restore();
        }
      };
    },
    mill(o, L) {
      const p = L.part(o.from); if (!p) return null; const [hx, hy] = p.hub, r = p.r;
      const S = 4, size = (r + 8) * 2, rot = document.createElement('canvas'); rot.width = rot.height = size * S; const g = rot.getContext('2d');
      g.scale(S, S); g.translate(size / 2, size / 2); if ('filter' in g) g.filter = 'blur(0.55px)';
      for (let i = 0; i < 4; i++) {
        g.save(); g.rotate(i * Math.PI / 2);
        const wn = 7, wf = 19; // sail narrower near the hub
        g.beginPath(); g.moveTo(16, 1); g.lineTo(r, 1); g.lineTo(r, wf); g.lineTo(16, wn + 2); g.closePath();
        g.fillStyle = 'rgba(255,244,232,.62)'; g.fill(); g.strokeStyle = '#e6a07c'; g.lineWidth = 2.4; g.stroke();
        g.lineWidth = 1.3; g.strokeStyle = 'rgba(222,140,104,.9)';
        for (let k = 1; k < 6; k++) { const xx = 16 + k * (r - 16) / 6, hh = wn + 2 + (wf - wn - 2) * (xx - 16) / (r - 16); g.beginPath(); g.moveTo(xx, 1); g.lineTo(xx, hh); g.stroke(); }
        g.beginPath(); g.moveTo(16, (wn + 3) / 2 + 1); g.lineTo(r, wf / 2 + 1); g.stroke();
        g.strokeStyle = '#cf8262'; g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(3, 0); g.lineTo(r + 2, 0); g.stroke();
        g.restore();
      }
      g.filter = 'none'; g.fillStyle = '#a9483f'; g.beginPath(); g.arc(0, 0, 6.5, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(-1.5, -1.5, 2.5, 0, TAU); g.fill();
      return (ctx, t) => { ctx.save(); ctx.translate(hx, hy); ctx.scale(0.92, 1); ctx.rotate(t * o.speed + 0.35); ctx.drawImage(rot, -size / 2, -size / 2, size, size); ctx.restore(); };
    },
    foam(o) {
      const [x, y, w, h] = o.region; const fs = Array.from({ length: o.n }, () => ({ x: R(x, x + w), y: R(y, y + h), ph: R(0, TAU), sp: R(1.5, 3) }));
      return (ctx, t) => { for (const f of fs) { const a = Math.sin(t * f.sp + f.ph); if (a > 0) star4(ctx, f.x, f.y, 4 * a + 1, a * 0.9, '#ffffff'); else if (a < -0.97) { f.x = R(x, x + w); f.y = R(y, y + h); } } };
    },
    hint(o, L) { // every few seconds, a soft ring shows one animal can be tapped
      let next = 2.5, cur = null, life = 0;
      return (ctx, t, dt) => {
        next -= dt; if (next <= 0 && L.taps.length) { cur = L.taps[Math.floor(R(0, L.taps.length))]; life = 0; next = o.every; }
        if (!cur) return; life += dt; const k = life / 1.4; if (k > 1) { cur = null; return; }
        const [bx, by, bw, bh] = cur.box, cx = bx + bw / 2, cy = by + bh / 2, rr = Math.max(bw, bh) * (0.45 + k * 0.35);
        ctx.save(); ctx.strokeStyle = `rgba(255,205,70,${(1 - k) * 0.9})`; ctx.lineWidth = 3 * (1 - k) + 1; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.stroke(); ctx.restore();
      };
    }
  };

  /* ---------- scene life cycle ---------- */
  async function mount(id, stage, hits) {
    unmount(); const token = ++seq;
    const spec = window.SCENES && window.SCENES[id];
    const amb = spec ? spec.ambience : (window.SCENE_AMBIENCE || {})[id] || null;
    window.Sound && Sound.ambience(amb);
    if (!spec || reduce.matches) return;
    await partsReady; if (token !== seq) return;
    const pdata = parts[String(spec.partsFrom || id)] || { parts: {} };
    const L = { id, k: 1, taps: [], links: [], part: n => pdata.parts[n], alive: true };
    live = L;
    const root = document.createElement('div'); root.className = 'scene'; root.style.opacity = '0';
    const back = document.createElement('canvas'), front = document.createElement('canvas'), layer = document.createElement('div');
    back.className = 'fx fx-back'; front.className = 'fx fx-front'; layer.className = 'sprites';
    const waits = [];
    if (spec.base && pdata.base) { const b = document.createElement('img'); b.className = 'scene-base'; b.alt = ''; b.src = pdata.base; root.append(b); waits.push(b.decode().catch(() => { })); }
    root.append(back, layer, front);
    for (const s of spec.sprites || []) {
      const p = pdata.parts[s.part]; if (!p || !p.src) continue;
      const el = document.createElement('img'); el.className = 'sprite' + (s.idle ? ' idle-' + s.idle : ''); el.alt = ''; el.src = p.src; el.draggable = false; place(el, p.box);
      el.style.setProperty('--dur', (s.dur || 4) + 's'); el.style.setProperty('--delay', (s.delay || 0) + 's'); el.style.setProperty('--amp', s.amp || 1);
      if (s.pivot) el.style.transformOrigin = `${s.pivot[0] * 100}% ${s.pivot[1] * 100}%`;
      layer.append(el); waits.push(el.decode().catch(() => { }));
      if (s.tap) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'critter'; b.setAttribute('aria-label', s.tap.label); b.title = s.tap.label; place(b, p.box);
        b.addEventListener('click', e => { e.stopPropagation(); tap(L, el, s, p); }); L.taps.push({ box: p.box, el, b });
      }
      if (s.link) L.links.push(() => {
        const on = v => el.classList.toggle('lit', v);
        hits.querySelectorAll(`.hotspot[data-to="${s.link}"]`).forEach(h => { h.addEventListener('pointerenter', () => on(true)); h.addEventListener('pointerleave', () => on(false)); h.addEventListener('focus', () => on(true)); h.addEventListener('blur', () => on(false)); });
      });
    }
    L.draw = { back: [], front: [] };
    for (const f of spec.fx || []) { if (token !== seq) return; let fn = FX[f.type] && await FX[f.type](f, L); if (fn && f.clip) { const inner = fn, poly = f.clip; fn = (ctx, t, dt) => { ctx.beginPath(); poly.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.clip(); inner(ctx, t, dt); }; } if (fn) L.draw[f.front || ['leaves', 'butterflies', 'bubbles', 'hint', 'foam'].includes(f.type) && f.front !== false ? 'front' : 'back'].push(fn); }
    await Promise.all(waits);
    if (live !== L || token !== seq) return;
    stage.insertBefore(root, hits);
    L.taps.forEach(x => hits.append(x.b)); L.links.forEach(f => f());
    L.root = root; L.back = back.getContext('2d'); L.front = front.getContext('2d'); L.canvases = [back, front]; L.stage = stage;
    L.ro = new ResizeObserver(() => size(L)); L.ro.observe(stage); size(L);
    requestAnimationFrame(() => { root.style.opacity = '1'; });
    last = performance.now(); L.t = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  }
  function size(L) {
    const w = L.stage.clientWidth, dpr = Math.min(window.devicePixelRatio || 1, w > 900 ? 1 : 2);
    const cw = Math.max(1, Math.round(w * dpr)), ch = Math.round(cw * H / W); L.k = cw / W;
    for (const c of L.canvases) { c.width = cw; c.height = ch; }
  }
  function frame(now) {
    const L = live; if (!L || !L.root) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; L.t += dt;
    if (!document.hidden) for (const side of ['back', 'front']) {
      const ctx = L[side]; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.setTransform(L.k, 0, 0, L.k, 0, 0);
      for (const fn of L.draw[side]) { ctx.save(); try { fn(ctx, L.t, dt); } catch (e) { } ctx.restore(); }
    }
    raf = requestAnimationFrame(frame);
  }
  function tap(L, el, s, p) {
    if (window.Sound) { Sound.init(); const c = s.tap.call; if (Sound.ui[c]) Sound.ui[c](); else Sound.call(c); }
    if (el.animate) el.animate([{ scale: '1', rotate: '0deg' }, { scale: '1.22', rotate: '-5deg', offset: 0.25 }, { scale: '1.12', rotate: '4deg', offset: 0.5 }, { scale: '1.16', rotate: '-2deg', offset: 0.75 }, { scale: '1', rotate: '0deg' }], { duration: 750, easing: 'ease-out' });
    const bubble = document.createElement('div'); bubble.className = 'word-bubble'; bubble.textContent = s.tap.label;
    const [x, y, w] = p.box; Object.assign(bubble.style, { left: pct(x + w / 2, W), top: pct(Math.max(30, y - 8), H) });
    L.root.append(bubble); setTimeout(() => bubble.remove(), 1900);
    for (let i = 0; i < 7; i++) { const sp = document.createElement('i'); sp.className = 'spark'; sp.style.left = pct(x + w / 2, W); sp.style.top = pct(y + p.box[3] / 2, H); sp.style.setProperty('--a', (i / 7 * 360 + R(-15, 15)) + 'deg'); sp.style.setProperty('--d', R(40, 80) + '%'); L.root.append(sp); setTimeout(() => sp.remove(), 900); }
  }
  function unmount() {
    const L = live; live = null; cancelAnimationFrame(raf);
    if (!L) return; L.alive = false; L.ro && L.ro.disconnect();
    if (L.root) { const r = L.root; r.style.opacity = '0'; setTimeout(() => r.remove(), 260); }
  }
  reduce.addEventListener?.('change', () => unmount());
  return { mount, unmount, preload: id => partsReady.then(() => { const p = parts[String((window.SCENES[id] || {}).partsFrom || id)]; if (p) { if (p.base) loadImg(p.base); Object.values(p.parts).forEach(x => x.src && loadImg(x.src)); } }) };
})();
