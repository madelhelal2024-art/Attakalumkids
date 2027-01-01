'use strict';
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const ar = n => Number(n).toLocaleString('ar-EG', { useGrouping: false });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = () => window.Sound;
  document.body.dataset.world = 'island';

  /* opening: tap -> film -> page */
  const intro = $('#intro');
  function start() {
    if (!intro || intro.classList.contains('leaving')) return;
    S() && (S().init(), S().ui.start()); intro.classList.add('leaving'); setTimeout(() => intro.remove(), 950);
    if (window.Journey && !/[?&]nofilm/.test(location.search)) setTimeout(() => Journey.play(afterFilm, { cta: 'مستويات السلسلة' }), 250); else afterFilm();
  }
  function afterFilm() { document.documentElement.scrollTop = 0; curAmb = ''; setAmb('island'); }
  $('#intro-start').addEventListener('click', start);
  document.addEventListener('keydown', e => { if (document.getElementById('intro') && !intro.classList.contains('leaving') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); start(); } });
  $('#replay').addEventListener('click', () => { S() && S().init(); Journey.play(afterFilm, { cta: 'مستويات السلسلة' }); });

  /* in-page links (the page uses <base href="/">) */
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return; e.preventDefault(); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });

  /* sound button */
  const sb = $('#x-sound');
  const paint = m => { sb.textContent = m ? '🔇' : '🔊'; sb.setAttribute('aria-pressed', String(!m)); sb.title = m ? 'تشغيل الأصوات' : 'كتم الأصوات'; };
  if (S()) { paint(S().muted); S().onMute(paint); }
  sb.addEventListener('click', () => { if (!S()) return; S().init(); S().setMuted(!S().muted); });

  /* world + ambience follow the section in view */
  let curAmb = '';
  const AMB = { island: 'island', farm: 'farm', space: 'space', sea: 'sea' };
  function setAmb(w) { if (!S() || document.querySelector('.journey') || w === curAmb) return; curAmb = w; S().ambience(AMB[w] || null); }
  function setWorld(w) { if (w && document.body.dataset.world !== w) { document.body.dataset.world = w; fly.theme(w); S() && S().ui && curAmb && S().ui.whoosh(); } setAmb(w); }
  const io = new IntersectionObserver(es => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      const s = e.target;
      if (!s.classList.contains('on')) { s.classList.add('on'); enter(s); }
      if (e.intersectionRatio > 0.45 && s.id !== 'worlds') setWorld(s.dataset.world);
      $('#xbar').classList.toggle('solid', s.id !== 'hero');
    }
  }, { threshold: [0.15, 0.45, 0.7] });
  $$('.xs, #worlds').forEach(s => io.observe(s));

  function countUp(el, delay) {
    const n = +el.dataset.n, plus = el.dataset.plus ? '+' : '';
    if (reduce) { el.textContent = plus + ar(n); return; }
    setTimeout(() => { let t0 = 0; const d = 1700; const f = t => { if (!t0) t0 = t; const k = Math.min(1, (t - t0) / d), v = Math.round(n * (1 - Math.pow(1 - k, 3))); el.textContent = (k === 1 ? plus : '') + ar(v); if (k < 1) requestAnimationFrame(f); else el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' }); }; requestAnimationFrame(f); }, delay);
  }
  function enter(s) {
    s.querySelectorAll('[data-n]').forEach((b, k) => countUp(b, 400 + k * 160));
    if (s.id === 'why') magicLoop();
  }

  /* jeem: sound -> letter -> the pictures that start with it, on a loop */
  const magic = $('#magic'); let mt = null;
  function magicLoop() {
    if (reduce) { magic.className = 'magic s1 s2 s3 s4 s5'; return; }
    let k = 0; clearInterval(mt);
    const step = () => { k++; if (k > 7) { magic.className = 'magic'; k = 0; return; } if (k <= 5) { magic.classList.add('s' + k); S() && S().ui && S().ui.pop(); } };
    step(); mt = setInterval(step, 1100);
  }
  let au = null;
  function playClip(src, el, onEnd) {
    S() && S().init();
    if (au && !au.paused && au.dataset.src === src) { au.pause(); return; }
    if (au) au.pause();
    au = new Audio(src); au.dataset.src = src; au.play().catch(() => { }); el && el.classList.add('playing'); S() && S().duck(true);
    au.onended = au.onpause = () => { el && el.classList.remove('playing'); S() && S().duck(false); onEnd && onEnd(); };
  }
  $('.mk.snd').addEventListener('click', e => playClip('media/ja.mp3', e.currentTarget));
  document.querySelectorAll('.pc').forEach(p => p.addEventListener('click', () => { S() && (S().init(), S().ui.boing()); p.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25) rotate(-8deg)' }, { transform: 'scale(1)' }], { duration: 600, easing: 'cubic-bezier(.2,1.6,.4,1)' }); }));

  /* hero: books react to the pointer */
  const hero = $('#hero');
  if (!reduce) hero.addEventListener('pointermove', e => {
    const x = (e.clientX / innerWidth - .5), y = (e.clientY / innerHeight - .5);
    $$('.boat').forEach((b, k) => { b.style.transform = `translate(${x * (14 + k * 6)}px, ${y * (10 + k * 3)}px)`; });
    $('.hero-parrot').style.translate = `${x * -40}px ${y * -30}px`;
  });

  /* names: tap to hear the madd vowels stretch */
  $$('.bn').forEach(b => b.addEventListener('click', () => { S() && (S().init(), S().ui.sparkle()); b.querySelectorAll('em').forEach((m, i) => m.animate([{ transform: 'none' }, { transform: 'translateY(-26px) scale(1.5)' }, { transform: 'none' }], { duration: 700, delay: i * 200, easing: 'cubic-bezier(.2,1.6,.4,1)' })); }));

  /* worlds: vertical scroll drives a horizontal journey */
  const wsec = $('#worlds'), wtrack = $('.wtrack'), wps = $$('.wp'), wnav = $$('.wnav span');
  let wk = -1;
  function onScroll() {
    const r = wsec.getBoundingClientRect(), total = wsec.offsetHeight - innerHeight;
    if (r.top < innerHeight && r.bottom > 0) {
      const p = Math.min(1, Math.max(0, -r.top / total));
      wtrack.style.transform = `translateX(${p * 75}%)`;
      const k = Math.min(3, Math.round(p * 3));
      if (k !== wk) { wk = k; wps.forEach((w, i) => w.classList.toggle('in', i === k)); wnav.forEach((n, i) => n.classList.toggle('cur', i === k)); }
      if (r.top <= innerHeight * .3 && r.bottom >= innerHeight * .7) setWorld(wps[k].dataset.world);
    }
    fly.scroll(scrollY);
  }
  addEventListener('scroll', onScroll, { passive: true }); setTimeout(onScroll, 0);
  wnav.forEach((n, i) => n.addEventListener('click', () => { const total = wsec.offsetHeight - innerHeight; scrollTo({ top: wsec.offsetTop + total * i / 3, behavior: reduce ? 'auto' : 'smooth' }); }));

  /* curriculum tabs */
  $$('.ptabs button').forEach(b => b.addEventListener('click', () => {
    $$('.ptabs button').forEach(x => x.classList.toggle('cur', x === b));
    const sk = b.dataset.t === 'skills'; $('#p-kick').textContent = sk ? 'المهارات اللغوية الأربع' : 'منهج السلسلة الصوتية'; $('#p-title').textContent = sk ? 'كيف تتدرّج المهارات عبر المستويات؟' : 'أربعة مسارات تعليمية متكاملة';
    $$('.ogrid').forEach(g => { const on = g.dataset.t === b.dataset.t; g.hidden = !on; if (on) g.querySelectorAll('.orow').forEach(r => r.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: (+r.style.getPropertyValue('--r')) * 90, fill: 'backwards' })); });
    S() && S().ui.pop();
  }));

  /* try-a-lesson: each step plays its real recording and lights its part of the page */
  const STEPS = [
    { src: 'media/ja.mp3', box: [52, 9, 46, 36], t: 'أستمع وأكرّر' },
    { src: 'media/jb.mp3', box: [52, 48, 46, 38], t: 'أستمع وأشير وأكرّر' },
    { src: 'media/jc.mp4', box: [2, 8, 47, 26], t: 'أتتبّع وأكتب وأنطق' },
    { src: 'media/jd.mp3', box: [2, 34, 47, 40], t: 'أشطب غير المسموع' },
    { src: 'media/jh.mp3', box: [2, 74, 47, 24], t: 'أستمع وأدندن' }
  ];
  const focus = $('.lpage .focus'), player = $('.lpage .player'), bar = player.querySelector('em');
  function setStep(i, play) {
    const s = STEPS[i]; $$('.lstep').forEach((b, k) => b.classList.toggle('cur', k === i));
    Object.assign(focus.style, { right: 'auto', left: s.box[0] + '%', top: s.box[1] + '%', width: s.box[2] + '%', height: s.box[3] + '%' });
    player.childNodes[1].textContent = ' ' + s.t + ' ';
    if (play) {
      if (s.src.endsWith('.mp4')) { openEx({ img: 'scenes/ui-pg-jeem.webp', wide: 1, meta: 'صوت حرف الجيم', title: s.t, text: '', video: s.src }); return; }
      playClip(s.src, player);
      const tick = () => { if (au && !au.paused && au.duration) { bar.style.background = `linear-gradient(90deg,var(--gold) ${au.currentTime / au.duration * 100}%,rgba(255,255,255,.3) 0)`; requestAnimationFrame(tick); } };
      setTimeout(tick, 200);
    }
  }
  focus.style.transition = 'all .6s cubic-bezier(.2,1.2,.3,1)';
  $$('.lstep').forEach((b, i) => b.addEventListener('click', () => setStep(i, true)));
  player.style.cursor = 'pointer'; player.addEventListener('click', () => setStep(+$$('.lstep').findIndex(b => b.classList.contains('cur')), true));

  /* reviews: flip between real pages (texts as in the original file) */
  const PG = {
    jeem: { img: 'scenes/ui-pg-jeem.webp', wide: 1, meta: 'كتاب الطالب • الوحدة الثانية • ص ٣٢ و٣٣', title: 'صوت حرف الجيم', sub: 'أستمع وأكرّر', text: '', audio: 'media/ja.mp3' },
    unitrev: { img: 'scenes/ui-pg-unitrev.webp', meta: 'المستوى الأول • ص ٣٨', title: 'مراجعة الوحدة الثانية', sub: 'تدريبات تطبيقية', text: 'أيّ الصور تبدأ بالصوت نفسه؟ سمِّ كل صورة، ثم اكتب ما تسمعه.' },
    story: { img: 'scenes/ui-pg-story.webp', meta: 'المستوى الأول • ص ٣٩', title: 'القصة المصوّرة', sub: 'هذا وهذه', text: 'أيّهما نقول عن الجرس وأيّهما عن الخيمة؟', video: 'media/story.mp4' },
    dialogue: { img: 'scenes/ui-pg-dialogue.webp', meta: 'المستوى الأول • ص ٤٠', title: 'النشاط التفاعلي', sub: 'التعارف', text: 'مرحبًا، أنا هارون، وهذه لين. كيف تعرّف زميلك إلى صديقك؟' },
    search: { img: 'scenes/ui-pg-search.webp', meta: 'المستوى الأول • ص ٤١', title: 'البحث في الصورة', sub: 'في مدينة الألعاب', text: 'أين الجرس؟ وأين الجمل؟ ابحث عن الصور الستّ، ثم سمِّها.' },
    review: { img: 'scenes/ui-pg-review.webp', wide: 1, meta: 'المستوى الأول • ص ٤٢ و٤٣', title: 'المراجعة العامة', sub: 'المراجعة الأولى', text: 'أيّ صورتين تسمع اسميهما؟ ضع دائرة حولهما، ثم انطق اسم كل صورة واكتب حرفها.' },
    song: { img: 'scenes/ui-pg-song.webp', meta: 'المستوى الأول • ص ٤٤', title: 'الأغنية الشاملة', sub: 'في المزرعة', text: 'ما الحيوانات التي تراها في المزرعة؟', video: 'media/song.mp4' },
    game: { img: 'scenes/ui-pg-game.webp', meta: 'المستوى الأول • ص ٤٥', title: 'اللعبة التعليمية', sub: 'العب وأتعلّم', text: 'أدر المؤشّر وتقدّم بعدد الخطوات. على أيّ صورة وصلت؟ سمّها وانطق صوتها الأوّل.' },
    anthem: { img: 'scenes/ui-pg-anthem.webp', wide: 1, meta: 'كتاب الطالب • جزيرة الحروف', title: 'أنشودة الحروف', sub: 'الحروف الهجائية', text: 'ابحث عن منطاد الجيم. ما الكلمة المصوّرة تحته؟' }
  };
  const plImg = $('#pl-img');
  const plbs = [...document.querySelectorAll('.plb')];
  function setPg(k) {
    const p = PG[k];
    plbs.forEach(b => b.classList.toggle('cur', b.dataset.pg === k));
    plImg.src = p.img; plImg.alt = p.title; plImg.classList.toggle('wide', !!p.wide);
    $('#pl-meta').textContent = p.meta; $('#pl-title').textContent = p.title; $('#pl-sub').textContent = p.sub; $('#pl-text').textContent = p.text;
    plImg.style.animation = 'none'; void plImg.offsetWidth; plImg.style.animation = '';
  }
  plbs.forEach(b => b.addEventListener('click', () => { S() && S().ui.whoosh(); setPg(b.dataset.pg); }));
  setPg('search');
  plImg.addEventListener('click', () => { const c = plbs.find(b => b.classList.contains('cur')); if (c) openEx(PG[c.dataset.pg]); });
  const EX = PG;
  const dlg = $('#ex');
  function openEx(e) {
    S() && S().ui.pop();
    const im = $('#ex-img'); im.src = e.img; im.alt = e.title; im.classList.toggle('wide', !!e.wide);
    $('#ex-title').textContent = e.title; $('#ex-text').textContent = [e.meta, e.sub, e.text].filter(Boolean).join(' · ');
    const m = $('#ex-media'); m.replaceChildren();
    const add = (tag, src) => { const v = document.createElement(tag); v.controls = true; v.preload = 'metadata'; if (tag === 'video') v.playsInline = true; v.src = src; m.append(v); v.addEventListener('play', () => S() && S().duck(true)); v.addEventListener('pause', () => S() && S().duck(false)); };
    if (e.video) add('video', e.video); if (e.audio) add('audio', e.audio);
    dlg.showModal();
  }
  $$('[data-ex]').forEach(c => c.addEventListener('click', () => EX[c.dataset.ex] && openEx(EX[c.dataset.ex])));
  const closeDlg = () => { dlg.querySelectorAll('video,audio').forEach(x => x.pause()); dlg.close(); };
  $('.ex-close').addEventListener('click', closeDlg);
  dlg.addEventListener('click', e => { if (e.target === dlg) closeDlg(); });
  dlg.addEventListener('close', () => { dlg.querySelectorAll('video,audio').forEach(x => x.pause()); S() && S().duck(false); });

  /* flying icons: letters, harakat, stars and creatures, themed by world */
  var fly = (() => {
    const cv = $('#fly'), cx = cv.getContext('2d');
    const imgs = {}; ['s008-jeem', 's008-baa', 's008-alif', 's008-star', 's012-saturn', 's010-bluebird', 's010-yellowbird', 's020-ladybug', 's014-chest'].forEach(n => { const i = new Image(); i.src = 'scenes/' + n + '.webp'; imgs[n] = i; });
    const T = {
      island: { glyphs: 'أبتثجحخدذرزسشصضطظعغفقكلمنهوي', cols: ['#ff7a59', '#2a9fd0', '#f7b42c', '#44b36b', '#b05bd6'], sprites: ['s008-jeem', 's008-baa', 's008-alif'], bubble: 1 },
      farm: { glyphs: 'بَ تُ سِ مْ دَ نُ رِ كْ'.split(' ').join(''), marks: ['َ', 'ُ', 'ِ', 'ْ'], cols: ['#e8553b', '#f7b42c', '#4f8a2c', '#ff8fb1', '#2a9fd0'], sprites: ['s010-bluebird', 's010-yellowbird', 's020-ladybug'], leaf: 1 },
      space: { glyphs: 'اوي', cols: ['#ffd37a', '#a8c8ff', '#ff9ad5', '#9fffe0'], sprites: ['s008-star', 's012-saturn'], star: 1 },
      sea: { glyphs: 'ةهتقكغخ', cols: ['#ffffff', '#ffe07a', '#9fe8ff'], sprites: ['s014-chest'], bub: 1 }
    };
    let W = 0, H = 0, dpr = 1, theme = 'island', P = [], sy = 0, lsy = 0, t0 = 0;
    function size() { dpr = innerWidth > 900 ? 1 : Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function spawn(initial) {
      const th = T[theme], r = Math.random();
      const kind = r < .14 ? 'img' : r < .28 && th.star ? 'star' : r < .3 && th.bub ? 'bub' : 'glyph';
      let g = th.glyphs[Math.floor(Math.random() * th.glyphs.length)];
      if (theme === 'farm' && Math.random() < .5) g = th.marks[Math.floor(Math.random() * 4)] === 'ْ' ? 'ـْـ' : 'ـ' + th.marks[Math.floor(Math.random() * 4)] + 'ـ';
      return { kind, g, img: th.sprites[Math.floor(Math.random() * th.sprites.length)], col: th.cols[Math.floor(Math.random() * th.cols.length)],
        x: Math.random() * W, y: initial ? Math.random() * H : (theme === 'sea' ? H + 40 : Math.random() < .5 ? H + 40 : -40),
        z: .4 + Math.random() * .9, s: 22 + Math.random() * 34, vx: (Math.random() - .5) * .25, vy: theme === 'sea' ? -(.25 + Math.random() * .5) : (Math.random() - .5) * .35 - .08,
        rot: (Math.random() - .5) * .6, vr: (Math.random() - .5) * .006, ph: Math.random() * 6.28, a: 0 };
    }
    function reset() { const n = W < 700 ? 14 : 26; P = Array.from({ length: n }, () => spawn(true)); }
    function draw(t) {
      requestAnimationFrame(draw);
      if (document.hidden) return;
      const dt = Math.min(50, t - (t0 || t)); t0 = t;
      const ds = sy - lsy; lsy = sy;
      cx.clearRect(0, 0, W, H);
      for (let i = 0; i < P.length; i++) {
        const p = P[i];
        p.x += (p.vx + Math.sin(t / 1400 + p.ph) * .25) * dt / 16 * p.z; p.y += p.vy * dt / 16 * p.z - ds * p.z * .35; p.rot += p.vr * dt;
        p.a = Math.min(1, p.a + dt / 900);
        if (p.y < -80 || p.y > H + 80 || p.x < -80 || p.x > W + 80) { P[i] = spawn(false); continue; }
        cx.save(); cx.globalAlpha = p.a * (.35 + p.z * .5); cx.translate(p.x, p.y); cx.rotate(p.rot);
        const s = p.s * p.z;
        if (p.kind === 'img' && imgs[p.img].complete && imgs[p.img].naturalWidth) { const im = imgs[p.img], k = s * 1.6 / Math.max(im.width, im.height); cx.drawImage(im, -im.width * k / 2, -im.height * k / 2, im.width * k, im.height * k); }
        else if (p.kind === 'star') { const tw = .6 + .4 * Math.sin(t / 300 + p.ph); cx.fillStyle = p.col; cx.beginPath(); for (let j = 0; j < 10; j++) { const rr = j % 2 ? s * .22 : s * .55 * tw; const an = j * Math.PI / 5 - Math.PI / 2; cx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } cx.closePath(); cx.shadowColor = p.col; cx.shadowBlur = 14; cx.fill(); }
        else if (p.kind === 'bub') { cx.strokeStyle = 'rgba(255,255,255,.8)'; cx.lineWidth = 2; cx.beginPath(); cx.arc(0, 0, s * .4, 0, 6.283); cx.stroke(); cx.fillStyle = 'rgba(255,255,255,.5)'; cx.beginPath(); cx.arc(-s * .13, -s * .13, s * .09, 0, 6.283); cx.fill(); }
        else {
          if (T[theme].bubble) { cx.fillStyle = 'rgba(255,255,255,.85)'; cx.beginPath(); cx.arc(0, 0, s * .62, 0, 6.283); cx.fill(); }
          cx.font = `900 ${s}px Arial, sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
          if (theme === 'space') { cx.shadowColor = p.col; cx.shadowBlur = 16; }
          cx.fillStyle = p.col; cx.fillText(p.g, 0, s * .06);
          if (!T[theme].bubble && theme !== 'space') { cx.lineWidth = 3; cx.strokeStyle = 'rgba(255,255,255,.7)'; cx.strokeText(p.g, 0, s * .06); cx.fillText(p.g, 0, s * .06); }
        }
        cx.restore();
      }
    }
    size(); reset(); addEventListener('resize', () => { size(); reset(); });
    if (!reduce) requestAnimationFrame(draw);
    return { theme(w) { if (T[w] && w !== theme) { theme = w; P.forEach((p, i) => { if (i % 2 === 0) P[i] = spawn(true), P[i].a = 0; }); setTimeout(() => P.forEach((p, i) => { if (i % 2) P[i] = spawn(true), P[i].a = 0; }), 500); } }, scroll(y) { sy = y; } };
  })();
})();
