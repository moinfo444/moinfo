/* لوحة «ابدأ من هنا» للمبتدئين: 3 خطوات بسيطة تصنع رسالة (برومت) جاهزة للنسخ. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const KINDS = {
    write: { name: 'اكتب لي', make: (t) => 'أنت مساعد كتابة لطيف وواضح. اكتب لي: ' + t + '. استخدم كلمات سهلة وجملاً قصيرة، وأعطني النتيجة جاهزة للاستخدام.',
      ph: 'مثال: رسالة شكر لمعلمتي', ex: ['رسالة شكر لمعلمتي', 'قصة قصيرة عن قطة شجاعة', 'دعوة لحفلة عيد ميلاد أخي'] },
    explain: { name: 'اشرح لي', make: (t) => 'اشرح لي بطريقة سهلة جداً كأنني طفل عمره 10 سنوات: ' + t + '. استخدم أمثلة من الحياة وقسّم الشرح إلى خطوات صغيرة، ثم اسألني 3 أسئلة بسيطة لأتأكد أنني فهمت.',
      ph: 'مثال: كيف تعمل الجاذبية؟', ex: ['كيف تعمل الجاذبية؟', 'لماذا تتغير الفصول؟', 'ما هو الكسر في الرياضيات؟'] },
    draw: { name: 'ارسم لي', make: (t) => 'ارسم لي صورة: ' + t + '. اجعل الألوان زاهية والتفاصيل واضحة، وبشكل جميل ومناسب لكل الأعمار.',
      ph: 'مثال: صاروخ يطير بين النجوم', ex: ['صاروخ يطير بين النجوم', 'بيت صغير على شاطئ البحر', 'روبوت لطيف يزرع الورد'] },
    ideas: { name: 'أفكار', make: (t) => 'أعطني 10 أفكار مبتكرة وسهلة التنفيذ عن: ' + t + '. اكتب كل فكرة في سطر واحد مع جملة تشرحها.',
      ph: 'مثال: مشروع علوم للمدرسة', ex: ['مشروع علوم للمدرسة', 'هدية لأمي', 'ألعاب أفعلها في العطلة'] },
    sell: { name: 'بيع منتجي', make: (t) => 'اكتب وصفاً جذاباً وبسيطاً لمنتجي: ' + t + '. أضف عنواناً قصيراً وخمس نقاط تُظهر مميزاته وجملة تدعو للشراء.',
      ph: 'مثال: حقيبة مدرسية خفيفة وملونة', ex: ['حقيبة مدرسية خفيفة وملونة', 'عطر برائحة الورد', 'كوب يحافظ على حرارة الشاي'] },
    translate: { name: 'ترجم لي', make: (t) => 'ترجم لي هذا النص ترجمة واضحة وطبيعية، وإذا كانت هناك كلمة صعبة اشرحها باختصار: ' + t,
      ph: 'مثال: Good morning, how are you?', ex: ['Good morning, how are you?', 'صباح الخير يا صديقي', 'Thank you for your help'] }
  };
  let kind = '';
  const msg = (text, ok) => { const el = $('kidMsg'); if (!el) return; el.textContent = text || ''; el.className = 'kid-msg' + (ok ? ' ok' : ''); };

  function selectKind(k) {
    if (!KINDS[k]) return;
    kind = k;
    document.querySelectorAll('[data-kid-kind]').forEach((b) => {
      const on = b.dataset.kidKind === k;
      b.classList.toggle('selected', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const idea = $('kidIdea'); if (idea) idea.placeholder = KINDS[k].ph;
    const box = $('kidExamples');
    if (box) {
      box.textContent = '';
      KINDS[k].ex.forEach((text) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'kid-example'; b.textContent = text;
        b.addEventListener('click', () => { if (idea) { idea.value = text; idea.focus(); } });
        box.appendChild(b);
      });
    }
    msg('ممتاز! الآن اكتب فكرتك في الخطوة 2 👇', true);
    $('kidStep2')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
    try {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy'); ta.remove(); return ok;
    } catch (e) { return false; }
  }

  function make() {
    if (!kind) { msg('اختر ما تريده من الخطوة 1 أولاً 👆'); $('kidStep1')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const idea = ($('kidIdea')?.value || '').trim();
    if (!idea) { msg('اكتب فكرتك أولاً 😊'); $('kidIdea')?.focus(); return; }
    const text = KINDS[kind].make(idea.replace(/\s+/g, ' ').replace(/[.!؟?،,]+$/, ''));
    $('kidOutput').value = text;
    $('kidResult').hidden = false;
    msg('تمت صناعة رسالتك! انسخها وافتح صديقك الذكي 🎉', true);
    $('kidResult').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function reset() {
    kind = '';
    document.querySelectorAll('[data-kid-kind]').forEach((b) => { b.classList.remove('selected'); b.setAttribute('aria-pressed', 'false'); });
    if ($('kidIdea')) { $('kidIdea').value = ''; $('kidIdea').placeholder = 'اكتب فكرتك هنا...'; }
    if ($('kidExamples')) $('kidExamples').textContent = '';
    if ($('kidOutput')) $('kidOutput').value = '';
    if ($('kidResult')) $('kidResult').hidden = true;
    msg('');
    $('kidStep1')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function init() {
    if (!$('startTab')) return;
    document.querySelectorAll('[data-kid-kind]').forEach((b) => b.addEventListener('click', () => selectKind(b.dataset.kidKind)));
    $('kidMakeBtn')?.addEventListener('click', make);
    $('kidResetBtn')?.addEventListener('click', reset);
    $('kidCopyBtn')?.addEventListener('click', async () => {
      const text = $('kidOutput')?.value || '';
      if (!text) { msg('اصنع الرسالة أولاً ✨'); return; }
      msg((await copyText(text)) ? 'تم النسخ ✅ الصقها عند صديقك الذكي' : 'تعذر النسخ تلقائياً؛ اضغط على النص ثم انسخه يدوياً', true);
    });
    document.querySelectorAll('[data-kid-open]').forEach((a) => a.addEventListener('click', async () => {
      const text = $('kidOutput')?.value || '';
      if (text) { const ok = await copyText(text); msg(ok ? 'نسخنا الرسالة لك ✅ الصقها في المنصة التي فُتحت' : 'افتح المنصة ثم الصق الرسالة', true); }
    }));
    $('kidGoProBtn')?.addEventListener('click', () => { if (typeof switchTab === 'function') switchTab('chatTab'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
})();
