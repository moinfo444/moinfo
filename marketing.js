/* moinfo AI Pro — تبويب التسويق وSEO. محلي بالكامل: لا طلبات شبكة ولا مفاتيح API. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const KEY = 'moinfo.mkContext';
  const REPO = 'https://github.com/coreyhaines31/marketingskills';
  const FIELDS = ['mkName','mkOne','mkAud','mkPain','mkEdge','mkGoal','mkKw','mkTone'];
  const SKILLS = [
    { id: 'product-marketing-context', t: 'سياق المنتج', d: 'الأساس: تعريف المنتج والجمهور والرسالة.', base: true },
    { id: 'seo-audit', t: 'فحص SEO', d: 'تشخيص مشاكل الظهور في جوجل وترتيب الإصلاحات.' },
    { id: 'copywriting', t: 'كتابة نصوص تسويقية', d: 'صياغة نصوص الصفحات والإعلانات.' },
    { id: 'content-strategy', t: 'خطة محتوى', d: 'مواضيع وتقويم نشر مرتبط بهدفك.' },
    { id: 'page-cro', t: 'رفع التحويل', d: 'تحسين الصفحات لتحويل الزائر إلى عميل.' },
    { id: 'marketing-psychology', t: 'علم نفس التسويق', d: 'رسائل مبنية على سلوك الناس في القرار.' }
  ];
  let picked = 'seo-audit';
  let MKT_CMDS = [];
  const MKT_CAT_LABELS = { all: 'الكل (50)', seo: 'SEO وظهور', copy: 'كتابة إعلانات', ecom: 'متاجر (سلة/زد)', social: 'سوشيال ميديا', email: 'بريد إلكتروني', strategy: 'استراتيجية' };

  const lang = () => (typeof getPromptLang === 'function' ? getPromptLang() : 'ar');
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const read = () => Object.fromEntries(FIELDS.map(f => [f, ($(f)?.value || '').trim()]));
  const complete = (c) => ['mkName','mkOne','mkAud','mkPain'].every(k => c[k]);

  function badge() {
    const ok = complete(read());
    const b = $('mkCtxBadge'); if (!b) return;
    b.textContent = ok ? 'السياق مكتمل' : 'السياق غير مكتمل';
    b.classList.toggle('ok', ok);
  }

  function contextMd(c, en) {
    const s = (v) => v || (en ? '[not provided]' : '[غير محدد]');
    return en
      ? `# Product Marketing Context\n\n**Product:** ${s(c.mkName)}\n**One-liner:** ${s(c.mkOne)}\n**Target audience:** ${s(c.mkAud)}\n**Problem solved:** ${s(c.mkPain)}\n**Differentiator:** ${s(c.mkEdge)}\n**Current goal:** ${s(c.mkGoal)}\n**Priority keywords:** ${s(c.mkKw)}\n**Voice:** ${s(c.mkTone)}\n`
      : `# سياق تسويق المنتج\n\n**المنتج:** ${s(c.mkName)}\n**الوصف في جملة:** ${s(c.mkOne)}\n**الجمهور المستهدف:** ${s(c.mkAud)}\n**المشكلة التي يحلها:** ${s(c.mkPain)}\n**التميّز:** ${s(c.mkEdge)}\n**الهدف الحالي:** ${s(c.mkGoal)}\n**الكلمات المهمة:** ${s(c.mkKw)}\n**أسلوب الكتابة:** ${s(c.mkTone)}\n`;
  }

  function buildPrompt() {
    const c = read(), en = lang() === 'en';
    const sk = SKILLS.find(x => x.id === picked) || SKILLS[0];
    const rawTask = ($('mkTask')?.value || '').trim();
    const cmdList = MKT_CMDS.length ? MKT_CMDS : (window.SlashCommands && window.SlashCommands.getPack ? window.SlashCommands.getPack('marketing') : []);
    const cmdMode = window.SlashCommands ? window.SlashCommands.getMode() : 'expanded';
    const cmdRes = (typeof PromptCore !== 'undefined' && PromptCore.extractCommands && cmdList.length)
      ? PromptCore.extractCommands(rawTask, cmdList)
      : { cleanText: rawTask, found: [] };
    const task = cmdRes.cleanText;
    const cmdBlock = (typeof PromptCore !== 'undefined' && PromptCore.expandCommands)
      ? PromptCore.expandCommands(cmdRes.found, en ? 'en' : 'ar', cmdMode).join('\n')
      : '';
    const cmdPart = cmdBlock ? `\n\n${cmdBlock}` : '';
    const ctx = contextMd(c, en);
    return en
      ? `You are a marketing expert. Use this product context first, and do not ask me for anything already listed in it.\n\n${ctx}\nTask: ${task || '[describe the task]'}\nMethod: follow the "${sk.id}" skill (${REPO}/tree/main/skills/${sk.id}).${cmdPart}\n\nInstructions:\n1. Ground every recommendation in the context above.\n2. If something essential is missing, ask at most 3 specific questions.\n3. Prioritize actions by impact and effort.\n4. ${PromptCore.dialectLine('msa', 'en')}`
      : `أنت خبير تسويق. استخدم سياق المنتج التالي أولاً، ولا تسألني عن أي معلومة مذكورة فيه.\n\n${ctx}\nالمهمة: ${task || '[اكتب المهمة]'}\nالمنهج: اتبع مهارة "${sk.id}" (${REPO}/tree/main/skills/${sk.id}).${cmdPart}\n\nالمطلوب:\n1. اربط كل توصية بالسياق أعلاه.\n2. إن نقصت معلومة جوهرية فاسأل 3 أسئلة محددة كحد أقصى.\n3. رتّب الإجراءات حسب الأثر وسهولة التنفيذ.\n4. ${PromptCore.dialectLine(typeof getPromptDialect === 'function' ? getPromptDialect() : 'msa', 'ar')}`;
  }

  function renderSkills() {
    const box = $('mkSkills'); if (!box) return;
    box.replaceChildren();
    SKILLS.forEach(s => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mk-skill' + (s.id === picked ? ' active' : '');
      const t = document.createElement('strong'); t.textContent = s.t + (s.base ? ' — الأساس' : '');
      const d = document.createElement('small'); d.textContent = s.d;
      b.append(t, d);
      b.addEventListener('click', () => { picked = s.id; renderSkills(); });
      box.append(b);
    });
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
  }

  function renderMktCommands() {
    const bar = $('mkSlashQuickBar');
    const grid = $('mkCommandsGrid');
    const searchIn = $('mkCmdSearch');
    const catSel = $('mkCmdCat');
    const ta = $('mkTask');
    if (bar && MKT_CMDS.length) {
      bar.replaceChildren();
      const lbl = document.createElement('span'); lbl.className = 'slash-label'; lbl.textContent = 'اختصارات التسويق السريعة:';
      bar.append(lbl);
      const quick = ['mkt_audit','mkt_kw','mkt_meta','mkt_salla','mkt_aida','mkt_pas','mkt_cart','mkt_calendar','mkt_snap','mkt_funnel'];
      const byId = new Map(MKT_CMDS.map(c => [c.id, c]));
      quick.forEach(id => {
        const c = byId.get(id); if (!c) return;
        const b = document.createElement('button'); b.type = 'button'; b.className = 'slash-chip';
        b.title = `${c.title}: ${c.benefit}`; b.textContent = `${c.icon} /${c.id}`;
        b.addEventListener('click', () => {
          if (window.SlashCommands) window.SlashCommands.insertInto(ta, c.id, false);
          if (typeof toast === 'function') toast(`أُضيف /${c.id}`);
        });
        bar.append(b);
      });
    }
    if (!grid) return;
    const draw = () => {
      grid.replaceChildren();
      const q = (searchIn?.value || '').trim().toLowerCase();
      const cat = catSel?.value || 'all';
      const list = MKT_CMDS.filter(c => (cat === 'all' || c.category === cat) && (!q || `${c.id} ${c.title} ${c.benefit} ${c.ar}`.toLowerCase().includes(q)));
      if (!list.length) { const e = document.createElement('div'); e.className = 'muted-sm'; e.textContent = 'لا توجد اختصارات مطابقة.'; grid.append(e); return; }
      list.forEach(c => {
        const card = document.createElement('div'); card.className = 'cmd-card';
        const top = document.createElement('div'); top.className = 'cmd-card-top';
        const st = document.createElement('strong'); st.textContent = `${c.icon} /${c.id} — ${c.title}`;
        const bg = document.createElement('div'); bg.className = 'cmd-badges';
        const t1 = document.createElement('span'); t1.className = 'tag'; t1.textContent = MKT_CAT_LABELS[c.category] || c.category;
        const t2 = document.createElement('span'); t2.className = 'tag safe'; t2.textContent = c.platform_label;
        bg.append(t1, t2); top.append(st, bg);
        const p = document.createElement('p'); p.className = 'muted-sm'; p.style.margin = '6px 0'; p.textContent = c.benefit;
        const ins = document.createElement('button'); ins.type = 'button'; ins.className = 'success mini-action-btn'; ins.textContent = '＋ إدراج في البرومت';
        ins.addEventListener('click', () => {
          if (window.SlashCommands) window.SlashCommands.insertInto(ta, c.id, false);
          ta?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (typeof toast === 'function') toast(`أُضيف /${c.id}`);
        });
        card.append(top, p, ins); grid.append(card);
      });
    };
    searchIn?.addEventListener('input', draw);
    catSel?.addEventListener('change', draw);
    draw();
  }

  async function init() {
    if (!$('marketingTab')) return;
    try {
      try {
        const r = await window.__moinfoFetch('data/marketing_commands.json');
        if (r.ok) MKT_CMDS = (await r.json()).commands || [];
      } catch {}
      if (!MKT_CMDS.length) MKT_CMDS = ((typeof window.getEmbeddedJson === 'function') ? window.getEmbeddedJson('data/marketing_commands.json') : null)?.commands || [];
    } catch {}
    renderMktCommands();
    const saved = load();
    let saveTimer = null;
    const note = $('mkAutosaveNote');
    FIELDS.forEach(f => {
      if ($(f) && saved[f] != null) $(f).value = saved[f];
      $(f)?.addEventListener('input', () => {
        badge();
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
          try { localStorage.setItem(KEY, JSON.stringify(read())); } catch (e) {}
          if (note) note.textContent = '✓ حُفظ تلقائياً';
        }, 500);
      });
    });
    badge(); renderSkills();
    $('mkSaveCtx')?.addEventListener('click', () => {
      try { localStorage.setItem(KEY, JSON.stringify(read())); } catch (e) {}
      badge();
      if (typeof toast === 'function') toast(complete(read()) ? 'تم حفظ السياق' : 'تم الحفظ — أكمل الاسم والوصف والجمهور والمشكلة');
    });
    $('mkDownloadCtx')?.addEventListener('click', () => {
      const url = URL.createObjectURL(new Blob([contextMd(read(), lang() === 'en')], { type: 'text/markdown;charset=utf-8' }));
      const a = document.createElement('a'); a.href = url; a.download = 'product-marketing.md';
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    $('mkGen')?.addEventListener('click', async () => {
      if (!complete(read())) { if (typeof toast === 'function') toast('أكمل سياق المنتج أولاً (الخطوة 1)'); $('mkName')?.focus(); return; }
      if (!($('mkTask')?.value || '').trim()) { if (typeof toast === 'function') toast('اكتب المطلوب أولاً'); $('mkTask')?.focus(); return; }
      const text = buildPrompt();
      $('mkOut').textContent = text;
      const ok = await copy(text);
      if (typeof toast === 'function') toast(ok ? 'تم توليد البرومت ونسخه' : 'تم التوليد — انسخه يدوياً');
    });
    const OPEN_URLS = { chatgpt: 'https://chatgpt.com/', claude: 'https://claude.ai/new', gemini: 'https://gemini.google.com/app' };
    document.querySelectorAll('[data-mk-open]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const target = btn.dataset.mkOpen;
        let text = ($('mkOut')?.textContent || '').trim();
        if (!text || text === 'سيظهر البرومت هنا.') {
          if (!complete(read()) || !($('mkTask')?.value || '').trim()) {
            if (typeof toast === 'function') toast('أكمل السياق واكتب المطلوب أولاً');
            return;
          }
          text = buildPrompt();
          if ($('mkOut')) $('mkOut').textContent = text;
        }
        await copy(text);
        if (OPEN_URLS[target]) window.open(OPEN_URLS[target], '_blank', 'noopener,noreferrer');
        if (typeof toast === 'function') toast('تم نسخ البرومت وفتح المنصة');
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
})();
