import sys
p = sys.argv[1]
j = open(p).read()

def cut(a_marker, b_marker, new):
    global j
    a = j.index(a_marker)
    b = j.index(b_marker, a)
    j = j[:a] + new + j[b:]

cut("  /* why: the sound becomes", "  /* hero: books react", r'''  /* jeem: sound -> letter -> the pictures that start with it, on a loop */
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

''')

j = j.replace("player.childNodes[1].textContent = ' ' + s.t + ': تسجيل الدرس ';", "player.childNodes[1].textContent = ' ' + s.t + ' ';")
j = j.replace("openEx({ img: 'scenes/ui-pg-jeem.webp', wide: 1, title: s.t, text: 'مشهد التدريب كما يظهر في المواد المرئية.', video: s.src })",
              "openEx({ img: 'scenes/ui-pg-jeem.webp', wide: 1, meta: 'صوت حرف الجيم', title: s.t, text: '', video: s.src })")

cut("  /* activities: flip between real pages */", "  const dlg = $('#ex');", r'''  /* reviews: flip between real pages (texts as in the original file) */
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
''')

# the old EX object sat between "/* examples from the books */" and the dialog; remove it
if "  /* examples from the books */" in j:
    cut("  /* examples from the books */", "  const dlg = $('#ex');", "")

j = j.replace("    $('#ex-title').textContent = e.title; $('#ex-text').textContent = e.text;",
              "    $('#ex-title').textContent = e.title; $('#ex-text').textContent = [e.meta, e.sub, e.text].filter(Boolean).join(' · ');")
tab_old = "    $$('.ptabs button').forEach(x => x.classList.toggle('cur', x === b));"
assert tab_old in j
j = j.replace(tab_old, tab_old + "\n    const sk = b.dataset.t === 'skills'; $('#p-kick').textContent = sk ? 'المهارات اللغوية الأربع' : 'منهج السلسلة الصوتية'; $('#p-title').textContent = sk ? 'كيف تتدرّج المهارات عبر المستويات؟' : 'أربعة مسارات تعليمية متكاملة';")
j = j.replace("{ cta: 'اكتشف السلسلة' }", "{ cta: 'مستويات السلسلة' }")
open(p, 'w').write(j)
print('ok')
