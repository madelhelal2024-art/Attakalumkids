'use strict';
/* Slides rebuilt in HTML: live text that animates in, over the approved series art.
   cover: the part of the slide image this layer replaces (slide pixels, 1600 x 900); 'full' = all of it. */
window.HSLIDES = (() => {
  const U = 'scenes/ui-';
  const ar = n => Number(n).toLocaleString('ar-EG', { useGrouping: false });
  const head = (kicker, title, i = 0) => `<header class="hs-head"><p class="kicker a a-rise" style="--i:${i}">${kicker}</p><h2 class="title a a-rise" style="--i:${i + 1}">${title}</h2><svg class="brush" viewBox="0 0 520 26" preserveAspectRatio="none"><path d="M6 18 C120 6 300 4 514 12"/></svg></header>`;
  const btn = (label, to, primary, i) => `<button type="button" class="hb ${primary ? 'primary' : ''} a a-pop" style="--i:${i}" data-to="${to}">${label}</button>`;
  const blobs = `<div class="blob b1"></div><div class="blob b2"></div><div class="dots"></div>`;
  const stat = (n, label, img, to, i) => `<button type="button" class="stat a a-pop" style="--i:${i}" ${to ? `data-to="${to}"` : 'disabled'}><img src="${U}${img}.webp" alt=""><b class="count" data-n="${n}">${ar(0)}</b><span>${label}</span></button>`;

  const outcomes = (level, world, color, sections, index) => ({
    cover: [756, 0, 844, 900],
    html: `<div class="panel outcome" style="--lv:${color}">
      <p class="crumb a a-rise" style="--i:0"><span>${level}</span><i></i><span>${world}</span></p>
      <h2 class="bar a a-rise" style="--i:1">أبرز المخرجات التعليمية</h2>
      ${sections.map(([h, t], k) => `<section class="out a a-rise" style="--i:${2 + k}"><h3>${h}</h3><p>${t}</p></section>`).join('')}
      <nav class="navrow">${btn(`فهرس ${level}`, index, true, 6)}${btn('المستويات الأربعة', 7, false, 7)}</nav>
    </div>`
  });

  return {
    1: {
      cover: [612, 0, 988, 900],
      html: `<div class="panel cover-panel">
        <img class="logo a a-drop" style="--i:0" src="scenes/s001-logo.webp" alt="التكلّم، السلسلة الصوتية للأطفال">
        <h1 class="a a-rise" style="--i:2">سلسلة تأسيسية لتعليم العربية للناطقين بغيرها</h1>
        <p class="age a a-rise" style="--i:3">للأطفال من ٥ إلى ٧ سنوات</p>
        <div class="big2">${btn('٤ مستويات', 7, true, 4)}${btn('٨ كتب أساسية', 63, false, 5)}</div>
        <div class="chips">
          <button type="button" class="chip c1 a a-pop" style="--i:6" data-to="16"><b>مصاحبات صوتية</b><small>تسجيلات الدروس والأغاني</small></button>
          <button type="button" class="chip c2 a a-pop" style="--i:7" data-to="20"><b>مصاحبات مرئية</b><small>فيديوهات ورسوم متحركة</small></button>
          <button type="button" class="chip c3 a a-pop" style="--i:8" data-to="27"><b>مصاحبات مطبوعة</b><small>كتب تلوين وقصص مصوّرة</small></button>
        </div>
        <p class="authors a a-rise" style="--i:9">تأليف صابر المشرفي، وطارق حامد، ومحمد عادل</p>
        <button type="button" class="publisher a a-rise" style="--i:10" data-to="2">دار بروج للنشر</button>
      </div>`
    },
    2: {
      cover: 'full', bg: 'cream',
      html: `${blobs}${head('٤ مستويات في ٨ كتب أساسية', 'السلسلة في أرقام')}
        <div class="stats">${stat(127, 'درسًا', 'lessons', 0, 2)}${stat(36, 'مراجعة للوحدات', 'unitreview', 0, 3)}${stat(16, 'مراجعة عامة', 'review', 0, 4)}${stat(140, 'أغنية تعليمية', 'songs', 0, 5)}</div>
        <div class="highlight a a-rise" style="--i:7"><strong>أكثر من <b class="count" data-n="1400">${ar(0)}</b> نشاط وتدريب</strong><span>في كتب الطالب وكتب التدريبات للمستويات الأربعة</span></div>
        <nav class="navrow">${btn('القصص والألعاب والمصاحبات', 62, true, 8)}${btn('مستويات السلسلة', 7, false, 9)}</nav>`
    },
    62: {
      cover: 'full', bg: 'cream',
      html: `${blobs}${head('الأنشطة والمواد المصاحبة', 'السلسلة في أرقام')}
        <div class="stats">${stat(36, 'قصة مصوّرة', 'story', 19, 2)}${stat(36, 'حوارًا', 'dialogue', 24, 3)}${stat(36, 'لعبة للبحث في الصورة', 'search', 25, 4)}${stat(16, 'لعبة تعليمية', 'game', 21, 5)}</div>
        <button type="button" class="highlight link a a-rise" style="--i:7" data-to="27"><strong><b class="count" data-n="20">${ar(0)}</b> قصة للقراءة الموسّعة و٤ كتب تلوين</strong><span>لكل مستوى خمس قصص وكتاب تلوين</span></button>
        <nav class="navrow">${btn('لماذا هارون ولين؟', 3, true, 8)}${btn('الأرقام الأساسية', 2, false, 9)}</nav>`
    },
    3: {
      cover: [0, 0, 880, 900],
      html: `<div class="panel why">
        ${head('شخصيتا السلسلة', 'لماذا هارون ولين؟')}
        <div class="names a a-pop" style="--i:2"><button type="button" class="name" data-say="harun"><span>هَـ</span><em>ا</em><span>رُ</span><em>و</em><span>ن</span></button><button type="button" class="name girl" data-say="lin"><span>لِـ</span><em>ي</em><span>ن</span></button></div>
        <section class="a a-rise" style="--i:3"><h3>ثلاثة حروف مدّ في اسمين</h3><p>نسمع المدّ بالألف والواو في «هَارُون»، والمدّ بالياء في «لِين». وحين ينادي الطفل صديقَيه، يتدرّب على الأصوات الثلاثة.</p></section>
        <section class="a a-rise" style="--i:4"><h3 class="teal">اسمان مألوفان في ثقافات مختلفة</h3><p>يرافق هارون ولين الطفل في القصص والحوارات، فيتعرّف إليهما، ثم يتبادل الأدوار مع زملائه.</p></section>
        <nav class="navrow">${btn('التالي', 4, true, 5)}${btn('مستويات السلسلة', 7, false, 6)}</nav>
      </div>`
    },
    4: {
      cover: 'full', bg: 'cream',
      html: `${blobs}<img class="deco a a-drop" style="--i:1;left:92px;top:22px;width:112px" src="${U}booksplant.webp" alt="">${head('منهج السلسلة الصوتية', 'أربعة مسارات تعليمية متكاملة')}
        <div class="tracks">
          <div class="tr th"><span></span>${['المستوى الأول', 'المستوى الثاني', 'المستوى الثالث', 'المستوى الرابع'].map((l, k) => `<b class="a a-rise" style="--i:${2 + k}">${l}</b>`).join('')}</div>
          ${[['المسار الصوتي', 't1', ['أصوات الحروف', 'الحركات والسكون', 'المدود', 'الظواهر الصوتية']],
             ['المسار القرائي', 't2', ['الكلمات البصرية', 'المقاطع والكلمات', 'الكلمات والجمل', 'الجمل والفقرات']],
             ['المسار التواصلي', 't3', ['التعبيرات البسيطة', 'الحوارات القصيرة', 'المواقف الحياتية', 'التعبير الشفهي']],
             ['المسار الكتابي', 't4', ['الحرف وأول الكلمة', 'الحرف بالحركات والسكون', 'الحرف في مواضعه', 'الكلمات والجمل']]]
            .map(([t, c, cells], r) => `<div class="tr ${c}"><b class="track a a-left" style="--i:${4 + r * 2}">${t}</b>${cells.map((x, k) => `<span class="cell a a-pop" style="--i:${5 + r * 2 + k * 0.6}">${x}</span>`).join('')}</div>`).join('')}
        </div>
        <nav class="navrow">${btn('التالي', 5, true, 14)}${btn('مستويات السلسلة', 7, false, 15)}</nav>`
    },
    5: {
      cover: 'full', bg: 'cream',
      html: `${blobs}<img class="deco a a-drop" style="--i:1;left:70px;top:18px;width:170px" src="${U}books.webp" alt="">${head('المهارات اللغوية الأربع', 'كيف تتدرّج المهارات عبر المستويات؟')}
        <table class="skills"><thead class="a a-rise" style="--i:2"><tr><th>المهارة</th><th>المستوى الأول</th><th>المستوى الثاني</th><th>المستوى الثالث</th><th>المستوى الرابع</th></tr></thead><tbody>
        ${[['الاستماع', 'أصوات الحروف', 'الحركات والسكون', 'الحركات والمدود', 'الأصوات المتقاربة'],
           ['المحادثة', 'التحية والتعارف', 'حوارات قصيرة', 'البيع والشراء', 'مواقف الحياة اليومية'],
           ['القراءة', 'كلمات بصرية', 'المقاطع والكلمات', 'الكلمات والجمل', 'الجمل والفقرات'],
           ['الكتابة', 'الحرف منفردًا وفي البداية', 'الحرف مع ضبطه', 'الحرف في مواضعه', 'الكلمات والجمل']]
          .map((row, r) => `<tr class="a a-left" style="--i:${3 + r}"><th>${row[0]}</th>${row.slice(1).map((c, k) => `<td><i class="step" style="--k:${k}"></i>${c}</td>`).join('')}</tr>`).join('')}
        </tbody></table>
        <nav class="navrow">${btn('التالي', 6, true, 8)}${btn('مستويات السلسلة', 7, false, 9)}</nav>`
    },
    6: {
      cover: 'full', bg: 'cream',
      html: `${blobs}${head('', 'خطوات تقديم الدرس')}
        <button type="button" class="hb corner a a-pop" style="--i:2" data-to="7">المستويات الأربعة</button>
        <svg class="path" viewBox="0 0 1500 60" preserveAspectRatio="none"><path d="M1440 30 C1200 0 1100 60 900 30 S550 0 350 30 S120 60 60 30"/></svg>
        <div class="steps">
          ${[['الاستماع والتكرار', 'step1', 39, 's-teal'], ['الاستماع مع الإشارة', 'step2', 40, 's-gold'], ['التتبّع والكتابة', 'step3', 41, 's-teal'], ['التدريب الإنتاجي', 'step4', 42, 's-pink'], ['أغنية الدرس', 'step5', 43, 's-slate']]
            .map(([t, img, to, c], k) => `<button type="button" class="stepcard ${c} a a-pop" style="--i:${3 + k}" data-to="${to}"><span class="num">${ar(k + 1)}</span><b>${t}</b><img src="${U}${img}.webp" alt=""></button>`).join('')}
        </div>
        <div class="more a a-rise" style="--i:9">
          ${[['القصة المصوّرة', 'b-story', 19, 'm1'], ['النشاط التفاعلي', 'b-activity', 24, 'm2'], ['البحث في الصورة', 'b-search', 25, 'm3'], ['المراجعات العامة والأغاني الشاملة والألعاب', 'b-reviews', 54, 'm4']]
            .map(([t, img, to, c]) => `<button type="button" class="pill ${c}" data-to="${to}"><img src="${U}${img}.webp" alt=""><span>${t}</span></button>`).join('')}
        </div>`
    },
    8: outcomes('المستوى الأول', 'جزيرة الحروف', '#1e4f7c', [
      ['الأصوات والقراءة', 'يميّز صوت الحرف وينطقه ويربطه بشكله وصورته. ويقرأ كلمات مألوفة في قصص مصوّرة.'],
      ['المحادثة', 'يتبادل التحية ويعرّف بنفسه ويستخدم «هذا» و«هذه». ويسأل عن المكان والملكية ويجيب.'],
      ['الكتابة والأعداد', 'يكتب الحرف منفردًا وفي أوّل الكلمة، ويقرأ الأعداد من ١ إلى ١٠ ويكتبها.']], 9),
    10: outcomes('المستوى الثاني', 'مزرعة الحركات والسكون', '#3d6a2c', [
      ['الأصوات والقراءة', 'يميّز الحركات القصيرة والسكون، ويقرأ مقاطع وكلمات بسيطة ويفهم معانيها.'],
      ['المحادثة', 'يعرّف بنفسه وبأسرته، ويسأل عن الأشخاص والأشياء ويجيب في حوار قصير.'],
      ['الكتابة والأعداد', 'يكتب الحرف المتحرّك في أوّل الكلمة والساكن في وسطها، ويقرأ الأعداد من ١١ إلى ٢٠ ويكتبها.']], 11),
    12: outcomes('المستوى الثالث', 'كوكب المدود', '#4a4f9c', [
      ['الأصوات والقراءة', 'يفرّق بين الحركة القصيرة والمدّ، ويقرأ مقاطع ممدودة وكلمات وجملًا قصيرة ويفهمها.'],
      ['المحادثة', 'يسأل عن العمر ويجيب، ويتبادل أدوار البيع والشراء، ويسأل عن أسعار الأشياء وأماكنها.'],
      ['الكتابة والأعداد', 'يكتب الحرف في مواضعه المختلفة، ويقرأ ألفاظ العقود والمئة ويكتب الأعداد التي تدلّ عليها.']], 13),
    14: outcomes('المستوى الرابع', 'كنز القراءة', '#0f6a72', [
      ['الأصوات والقراءة', 'يميّز الأصوات المتقاربة ويحلّل الكلمات إلى مقاطع. ويقرأ جملًا وفقرات قصيرة ويفهم مضمونها.'],
      ['المحادثة والأعداد', 'يتحدّث عن يومه في البيت والمدرسة ويسأل زملاءه، ويستخدم الأعداد الترتيبية من الأوّل إلى العاشر.'],
      ['الكتابة', 'يفرّق بين التاء المربوطة والتاء المفتوحة والهاء، وينتقل من كتابة الكلمات إلى تأليف جمل بسيطة.']], 15),
    27: {
      cover: 'full', bg: 'cream',
      html: `${blobs}${head('مواد للاستخدام داخل الصف وفي البيت', 'المواد المصاحبة')}
        <div class="materials">
          ${[['reader', '٢٠ قصة مصوّرة', 'خمس قصص لكل مستوى', 19, 'teal'], ['coloring', '٤ كتب تلوين', 'كتاب لكل مستوى', 17, 'rust'], ['video', 'تسجيلات وفيديوهات', 'للدروس والقصص والأغاني', 20, 'navy']]
            .map(([img, t, s, to, c], k) => `<button type="button" class="mat ${c} m-${img} a a-pop" style="--i:${2 + k * 1.4}" data-to="${to}"><span class="pic"><img src="${U}${img}.webp" alt=""></span><b>${t}</b><small>${s}</small></button>`).join('')}
        </div>
        <nav class="navrow">${btn('الساعات التدريسية', 28, true, 7)}${btn('المستويات الأربعة', 7, false, 8)}</nav>`
    },
    28: {
      cover: 'full', bg: 'cream',
      html: `${blobs}<img class="deco a a-drop" style="--i:1;left:92px;top:30px;width:112px" src="${U}booksplant.webp" alt="">${head('مدة الحصة ٤٠ دقيقة', 'الساعات التدريسية للمستوى الأول')}
        <table class="skills hours"><thead class="a a-rise" style="--i:2"><tr><th>الجهة</th><th>مدة الحصة</th><th>عدد الحصص</th><th>إجمالي الساعات</th></tr></thead><tbody>
          <tr class="a a-left" style="--i:3"><th>المدارس</th><td>٤٠ دقيقة</td><td>من ٧٥ إلى ٩٠ حصة</td><td><b>من ٥٠ إلى ٦٠ ساعة</b></td></tr>
          <tr class="a a-left" style="--i:4"><th>المراكز</th><td>٤٠ دقيقة</td><td>٦٠ حصة و١٥ إضافية اختياريّة</td><td><b>من ٤٠ إلى ٥٠ ساعة</b></td></tr>
        </tbody></table>
        <h3 class="sub a a-rise" style="--i:5">توزيع حصص الدرس</h3>
        <div class="plans">
          ${[['حصة واحدة للمتقدّم', 'شرح في الصف وتدريبات منزلية', 1, 'navy'], ['حصتان للمسار العادي', 'حصة للشرح وأخرى للتدريب', 2, 'teal'], ['ثلاث حصص للمسار القياسي', 'حصة إضافية للمراجعة والتطبيق', 3, 'rust']]
            .map(([t, s, n, c], k) => `<div class="plan ${c} a a-pop" style="--i:${6 + k}"><span class="dotsrow">${'<i></i>'.repeat(n)}</span><b>${t}</b><small>${s}</small></div>`).join('')}
        </div>
        <nav class="navrow">${btn('التواصل مع الناشر', 29, true, 10)}${btn('المستويات الأربعة', 7, false, 11)}</nav>`
    },
    29: {
      cover: [872, 0, 728, 900],
      html: `<div class="panel contact">
        <img class="logo a a-drop" style="--i:0" src="scenes/s001-logo.webp" alt="التكلّم، السلسلة الصوتية للأطفال">
        <h2 class="a a-rise" style="--i:2">دار بروج للنشر</h2>
        <div class="contact-row">
          <a class="qr a a-pop" style="--i:3" href="https://www.burujbooks.com/ar/pages/at-takallum-kids" target="_blank" rel="noopener noreferrer"><img src="${U}qr.webp" alt="رمز صفحة السلسلة على موقع دار بروج"><span>صفحة السلسلة</span></a>
          <div class="lines">
            <a class="a a-rise" style="--i:4" href="https://attakallum.com" target="_blank" rel="noopener noreferrer">attakallum.com</a>
            <a class="a a-rise" style="--i:5" href="mailto:info@attakallum.com">info@attakallum.com</a>
            <a class="a a-rise" style="--i:6" href="tel:+201023201001" dir="ltr">+20 102 320 1001</a>
          </div>
        </div>
        <nav class="navrow">${btn('المستويات الأربعة', 7, true, 7)}${btn('بداية العرض', 1, false, 8)}</nav>
      </div>`
    }
  };
})();
