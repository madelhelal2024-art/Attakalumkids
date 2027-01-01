'use strict';
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const ar = n => Number(n).toLocaleString('ar-EG', { useGrouping: false });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = () => window.Sound;

  /* opening: tap -> film -> page */
  const intro = $('#intro');
  function start() {
    if (!intro || intro.classList.contains('leaving')) return;
    S() && (S().init(), S().ui.start()); intro.classList.add('leaving'); setTimeout(() => intro.remove(), 950);
    if (window.Journey && !/[?&]nofilm/.test(location.search)) setTimeout(() => Journey.play(afterFilm, { cta: 'اكتشف السلسلة' }), 250); else afterFilm();
  }
  function afterFilm() { document.documentElement.scrollTop = 0; setAmb('hero'); }
  $('#intro-start').addEventListener('click', start);
  document.addEventListener('keydown', e => { if (document.getElementById('intro') && !intro.classList.contains('leaving') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); start(); } });
  $('#replay').addEventListener('click', () => { S() && S().init(); Journey.play(afterFilm, { cta: 'اكتشف السلسلة' }); });

  /* in-page links (the page uses <base href="/">) */
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return; e.preventDefault(); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });

  /* sound button */
  const sb = $('#x-sound');
  const paint = m => { sb.textContent = m ? '🔇' : '🔊'; sb.setAttribute('aria-pressed', String(!m)); sb.title = m ? 'تشغيل الأصوات' : 'كتم الأصوات'; };
  if (S()) { paint(S().muted); S().onMute(paint); }
  sb.addEventListener('click', () => { if (!S()) return; S().init(); S().setMuted(!S().muted); });

  /* sections: dots, reveal, ambience */
  const secs = $$('.xs[data-name]').filter(s => !s.classList.contains('soon'));
  const dots = $('.xdots');
  secs.forEach(s => { const a = document.createElement('a'); a.href = '#' + s.id; a.dataset.name = s.dataset.name; a.setAttribute('aria-label', s.dataset.name); dots.append(a); });
  let curAmb = '';
  function setAmb(id) { const s = document.getElementById(id); const amb = s && s.dataset.amb; if (S() && amb !== curAmb && !document.querySelector('.journey')) { curAmb = amb; S().ambience(amb || null); } }
  const io = new IntersectionObserver(es => {
    for (const e of es) {
      if (e.isIntersecting && e.intersectionRatio > 0.3) {
        const s = e.target; if (!s.classList.contains('on')) { s.classList.add('on'); enter(s); }
        $$('.xdots a').forEach(a => a.classList.toggle('cur', a.getAttribute('href') === '#' + s.id));
        $('#xbar').classList.toggle('solid', s.id !== 'hero'); setAmb(s.id);
      }
    }
  }, { threshold: [0.3, 0.6] });
  $$('.xs').forEach(s => io.observe(s));

  function countUp(el, delay) {
    const n = +el.dataset.n, plus = el.dataset.plus ? '+' : '';
    if (reduce) { el.textContent = plus + ar(n); return; }
    setTimeout(() => { let t0 = 0; const d = 1500; const f = t => { if (!t0) t0 = t; const k = Math.min(1, (t - t0) / d), v = Math.round(n * (1 - Math.pow(1 - k, 3))); el.textContent = (k === 1 ? plus : '') + ar(v); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, delay);
  }
  function enter(s) {
    if (s.id === 'numbers') s.querySelectorAll('[data-n]').forEach((b, k) => countUp(b, 350 + k * 120));
    if (s.id === 'why') setTimeout(() => s.classList.add('solved'), 2200);
  }

  /* the ladder: the sound rung plays the real lesson recording */
  let au = null;
  $$('.rung').forEach(r => r.addEventListener('click', () => {
    S() && S().init();
    if (r.dataset.play) {
      if (au && !au.paused) { au.pause(); r.classList.remove('playing'); S() && S().duck(false); return; }
      au = au || new Audio('media/ja.mp3'); au.currentTime = 0; au.play().catch(() => { }); r.classList.add('playing'); S() && S().duck(true);
      au.onended = au.onpause = () => { r.classList.remove('playing'); S() && S().duck(false); };
    } else { S() && S().ui.pop(); r.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12) rotate(-3deg)' }, { transform: 'scale(1)' }], { duration: 450, easing: 'ease-out' }); }
  }));

  /* examples from the books */
  const EX = {
    jeem: { img: 'scenes/ui-pg-jeem.webp', wide: 1, title: 'نموذج درس: صوت حرف الجيم', text: 'صفحتان من كتاب الطالب للمستوى الأول: يستمع الطفل ويكرّر، ثم يشير، ثم يتتبّع ويكتب، ثم يتدرّب، ثم يدندن أغنية الدرس.', audio: 'ja' },
    song: { img: 'scenes/ui-pg-song.webp', title: 'الأغنية الشاملة', text: 'أغنية المزرعة في آخر الوحدة، ومعها مشهد متحرك.', video: 'song' },
    review: { img: 'scenes/ui-pg-review.webp', wide: 1, title: 'المراجعة العامة', text: 'بعد ثلاث وحدات يعود الطفل إلى الكلمات والأصوات التي تعلّمها ويستخدمها في أنشطة جديدة.' },
    story: { img: 'scenes/ui-pg-story.webp', title: 'القصة المصوّرة', text: 'قصة قصيرة في كل مراجعة للوحدة، ومعها مشهد متحرك.', video: 'story' },
    dialogue: { img: 'scenes/ui-pg-dialogue.webp', title: 'النشاط التفاعلي: حوار', text: 'حوار قصير بين هارون ولين، يتبادل فيه الأطفال الأدوار.' },
    game: { img: 'scenes/ui-pg-game.webp', title: 'اللعبة التعليمية', text: 'لعبة في المراجعة العامة يلعبها الأطفال معًا.' }
  };
  const dlg = $('#ex');
  $$('.ncard').forEach(c => c.addEventListener('click', () => {
    const e = EX[c.dataset.ex]; if (!e) return; S() && S().ui.pop();
    const im = $('#ex-img'); im.src = e.img; im.alt = e.title; im.classList.toggle('wide', !!e.wide);
    $('#ex-title').textContent = e.title; $('#ex-text').textContent = e.text;
    const m = $('#ex-media'); m.replaceChildren();
    if (e.video) { const v = document.createElement('video'); v.controls = true; v.playsInline = true; v.preload = 'metadata'; v.src = 'media/' + e.video + '.mp4'; m.append(v); v.addEventListener('play', () => S() && S().duck(true)); v.addEventListener('pause', () => S() && S().duck(false)); }
    if (e.audio) { const a = document.createElement('audio'); a.controls = true; a.preload = 'none'; a.src = 'media/' + e.audio + '.mp3'; m.append(a); a.addEventListener('play', () => S() && S().duck(true)); a.addEventListener('pause', () => S() && S().duck(false)); }
    dlg.showModal();
  }));
  const closeDlg = () => { dlg.querySelectorAll('video,audio').forEach(x => x.pause()); dlg.close(); };
  $('.ex-close').addEventListener('click', closeDlg);
  dlg.addEventListener('click', e => { if (e.target === dlg) closeDlg(); });
  dlg.addEventListener('close', () => { dlg.querySelectorAll('video,audio').forEach(x => x.pause()); S() && S().duck(false); });
})();
