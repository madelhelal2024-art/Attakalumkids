'use strict';
/* "The journey": a short animated film through the four worlds, built from the living scenes.
   Island of letters -> the farm -> the planet -> the deep sea, with camera moves and cinematic wipes. */
window.Journey = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const WORLDS = [
    { id: 8, art: 690, level: 'المستوى الأول', name: 'جزيرة الحروف', sub: 'أصوات الحروف', color: '#1e4f7c', tilt: [0.05, 0.62] },
    { id: 10, art: 740, level: 'المستوى الثاني', name: 'مزرعة الحركات والسكون', sub: 'المقاطع والكلمات', color: '#3d6a2c', tilt: [0.02, 0.6] },
    { id: 12, art: 700, level: 'المستوى الثالث', name: 'كوكب المدود', sub: 'الكلمات والجمل', color: '#4a4f9c', tilt: [0.0, 0.55] },
    { id: 14, art: 640, level: 'المستوى الرابع', name: 'كنز القراءة', sub: 'الجمل والفقرات', color: '#0f6a72', tilt: [0.0, 0.62] }
  ];
  let root = null, skipFlag = false, onEnd = null;

  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  const wait = async ms => { const t0 = performance.now(); while (performance.now() - t0 < ms) { if (skipFlag) throw new Error('skip'); await sleep(Math.min(120, ms)); } };

  /* One world on screen: the slide art fills the frame, the camera tilts down across it. */
  async function showWorld(w, i) {
    const frame = el('div', 'j-frame');
    const src = 'slides/' + String(w.id).padStart(3, '0') + '.webp';
    const blur = el('div', 'j-blur'); Object.assign(blur.style, { backgroundImage: `url(${src})`, backgroundSize: `${1600 / w.art * 100}% auto`, backgroundPosition: '0 30%' });
    const win = el('div', 'j-window'), stage = el('div', 'j-stage'), img = el('img', 'j-art'), hits = el('div', 'j-hits');
    img.src = src; img.alt = ''; stage.append(img, hits); win.append(stage); frame.append(blur, win);
    root.querySelector('.j-layers').append(frame);
    const vw = root.clientWidth, vh = root.clientHeight;
    const winW = Math.min(vw, Math.max(vw * 0.64, vh * 0.9));
    const stageW = winW * 1600 / w.art, stageH = stageW * 9 / 16, travel = Math.max(0, stageH - vh);
    Object.assign(win.style, { width: winW + 'px' }); Object.assign(stage.style, { width: stageW + 'px', height: stageH + 'px' });
    await img.decode().catch(() => { });
    await Motion.mount(w.id, stage, hits);
    const dur = 8800;
    stage.animate([{ transform: `translateY(${-travel * w.tilt[0]}px) scale(1.04)` }, { transform: `translateY(${-travel * w.tilt[1]}px) scale(1)` }], { duration: dur + 1600, easing: 'cubic-bezier(.45,0,.35,1)', fill: 'forwards' });
    blur.animate([{ transform: 'scale(1.35)' }, { transform: 'scale(1.2)' }], { duration: dur + 1600, fill: 'forwards' });
    // title card
    const t = el('div', 'j-title', `<span class="j-lv" style="background:${w.color}">${w.level}</span><h2 class="${w.name.length > 14 ? 'long' : ''}">${w.name.split(' ').map((c, k) => `<i style="--k:${k * 3}">${c}</i>`).join(' ')}</h2><p>${w.sub}</p>`);
    root.querySelector('.j-layers').append(t);
    setTimeout(() => window.Sound && Sound.ui.sparkle(), 700);
    setTimeout(() => t.classList.add('out'), 5600);
    return { frame, title: t, dur };
  }

  /* ---------- cinematic wipes ---------- */
  function cloudWipe(host) { // island -> farm: clouds rush in and part
    const c = el('div', 'wipe clouds');
    for (let k = 0; k < 14; k++) { const p = el('i'); p.style.setProperty('--x', (Math.random() * 110 - 5) + '%'); p.style.setProperty('--y', (Math.random() * 100) + '%'); p.style.setProperty('--s', (0.7 + Math.random() * 0.9).toFixed(2)); p.style.setProperty('--d', (Math.random() * 0.35).toFixed(2) + 's'); c.append(p); }
    host.append(c); window.Sound && Sound.ui.zoom(); return { el: c, half: 1100, total: 2300 };
  }
  function starWipe(host) { // farm -> space: night falls, stars streak past
    const c = el('div', 'wipe night'), cv = el('canvas'); c.append(cv); host.append(c);
    const g = cv.getContext('2d'); let w = cv.width = host.clientWidth, h = cv.height = host.clientHeight;
    const st = Array.from({ length: 260 }, () => ({ x: (Math.random() - 0.5) * w, y: (Math.random() - 0.5) * h, z: Math.random() * w }));
    let t0 = performance.now(), alive = true;
    const f = now => {
      if (!alive) return; const k = (now - t0) / 2400; g.clearRect(0, 0, w, h);
      const speed = 6 + 40 * Math.sin(Math.min(1, k) * Math.PI);
      for (const s of st) { const pz = s.z; s.z -= speed; if (s.z < 1) { s.z = w; s.x = (Math.random() - 0.5) * w; s.y = (Math.random() - 0.5) * h; continue; }
        const sx = w / 2 + s.x / s.z * w * 0.5, sy = h / 2 + s.y / s.z * w * 0.5, px = w / 2 + s.x / pz * w * 0.5, py = h / 2 + s.y / pz * w * 0.5;
        g.strokeStyle = `rgba(255,255,255,${Math.min(1, 1.4 - s.z / w)})`; g.lineWidth = Math.max(1, 2.4 - s.z / w * 2); g.beginPath(); g.moveTo(px, py); g.lineTo(sx, sy); g.stroke(); }
      if (k < 1.2) requestAnimationFrame(f);
    };
    requestAnimationFrame(f); window.Sound && Sound.ui.zoom(); setTimeout(() => window.Sound && Sound.ui.sparkle(), 700);
    return { el: c, half: 1200, total: 2600, stop: () => { alive = false; } };
  }
  function waterWipe(host) { // space -> sea: a wave of water rises over the screen with bubbles
    const c = el('div', 'wipe water', '<div class="wave"></div>');
    for (let k = 0; k < 26; k++) { const b = el('i'); b.style.setProperty('--x', (Math.random() * 100) + '%'); b.style.setProperty('--s', (6 + Math.random() * 22).toFixed(0) + 'px'); b.style.setProperty('--d', (0.5 + Math.random() * 0.9).toFixed(2) + 's'); c.append(b); }
    host.append(c); window.Sound && (Sound.ui.whoosh(1), setTimeout(() => { for (let k = 0; k < 6; k++) setTimeout(() => Sound.call('bubble'), k * 70); }, 500));
    return { el: c, half: 1100, total: 2400 };
  }
  function lightWipe(host) { // sea -> finale: bubbles rise into light
    const c = el('div', 'wipe light');
    for (let k = 0; k < 40; k++) { const b = el('i'); b.style.setProperty('--x', (Math.random() * 100) + '%'); b.style.setProperty('--s', (8 + Math.random() * 30).toFixed(0) + 'px'); b.style.setProperty('--d', (Math.random() * 0.8).toFixed(2) + 's'); c.append(b); }
    host.append(c); window.Sound && Sound.ui.sparkle(); return { el: c, half: 1200, total: 2400 };
  }
  const WIPES = [cloudWipe, starWipe, waterWipe, lightWipe];

  let cta = 'ادخل العرض';
  async function finale() {
    const f = el('div', 'j-finale', `<div class="intro-sun"></div><div class="intro-cloud c1"></div><div class="intro-cloud c2"></div>
      <div class="intro-waves" aria-hidden="true"><div class="w w1"></div><div class="w w2"></div><div class="w w3"></div></div>
      <img class="f-logo" src="scenes/s001-logo.webp" alt="التكلّم، السلسلة الصوتية للأطفال">
      <p class="f-line">رحلة من الحرف إلى القراءة، في أربعة عوالم</p>
      <div class="f-worlds">${[1, 2, 3, 4].map(k => `<img src="scenes/s007-world${k}.webp" alt="" style="--k:${k}">`).join('')}</div>
      <button type="button" class="intro-start f-go">${cta}</button>`);
    root.querySelector('.j-layers').append(f);
    Motion.unmount(); window.Sound && Sound.ambience('island');
    f.querySelector('.f-go').addEventListener('click', () => finish());
    window.Sound && Sound.ui.sparkle();
    await wait(45000); finish();
  }

  async function run() {
    let prev = null;
    for (let i = 0; i < WORLDS.length; i++) {
      const cur = await showWorld(WORLDS[i], i);
      if (prev) { prev.frame.remove(); prev.title.remove(); }
      if (i === 0) cur.frame.animate([{ opacity: 0, transform: 'scale(1.15)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 1400, easing: 'cubic-bezier(.2,.8,.2,1)' });
      await wait(cur.dur);
      const wipe = WIPES[i](root.querySelector('.j-fx'));
      await wait(wipe.half);
      prev = cur;
      if (i === WORLDS.length - 1) { prev.frame.remove(); prev.title.remove(); prev = null; }
      setTimeout(() => { wipe.stop && wipe.stop(); wipe.el.remove(); }, wipe.total - wipe.half + 200);
    }
    await finale();
  }

  function finish() {
    if (!root) return; skipFlag = true;
    const r = root; root = null; r.classList.add('leaving'); Motion.unmount();
    setTimeout(() => r.remove(), 900);
    document.removeEventListener('keydown', keys, true);
    onEnd && onEnd();
  }
  function keys(e) { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); finish(); } }

  function play(done, opts = {}) {
    if (root || reduce.matches || !window.Motion) { done && done(); return; }
    onEnd = done; skipFlag = false; cta = opts.cta || 'ادخل العرض';
    root = el('div', 'journey', `<div class="j-layers"></div><div class="j-fx"></div><div class="j-vignette"></div>
      <div class="j-bars"><i></i><i></i></div>
      <button type="button" class="j-skip">تخطّي الرحلة ←</button>`);
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'رحلة التكلّم عبر العوالم الأربعة');
    document.body.append(root);
    root.querySelector('.j-skip').addEventListener('click', finish);
    document.addEventListener('keydown', keys, true);
    run().catch(() => { });
  }

  /* Short wipe on the stage when the talk moves from one world to the next. */
  const worldOf = id => {
    if ([8, 9, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 30, 31, 32, 36, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 68, 69, 70, 71, 72, 73].includes(id) || (id >= 74 && id <= 82)) return 0;
    if ([10, 11, 33, 34, 35].includes(id) || (id >= 83 && id <= 91)) return 1;
    if ([12, 13, 37, 64, 65, 66, 67].includes(id) || (id >= 92 && id <= 100)) return 2;
    if ([14, 15, 38].includes(id) || (id >= 101 && id <= 109)) return 3;
    return -1;
  };
  function between(from, to, host) {
    if (reduce.matches) return;
    const a = worldOf(from), b = worldOf(to);
    if (b < 0 || a === b || a < 0) return;
    const wipe = [cloudWipe, cloudWipe, starWipe, waterWipe][b](host);
    wipe.el.classList.add('small');
    setTimeout(() => { wipe.stop && wipe.stop(); wipe.el.remove(); }, wipe.total);
  }
  return { play, finish, between, worldOf };
})();
