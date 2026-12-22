/* منطق البرومت والموجّه واختصارات الأوامر — دوال نقية قابلة للاختبار في Node وتعمل في المتصفح. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PromptCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const DIALECTS = {
    msa: 'اكتب بالعربية الفصحى المبسطة الواضحة.',
    eg: 'اكتب بالعامية المصرية البسيطة، وأبقِ المصطلحات التقنية كما هي.',
    sa: 'اكتب باللهجة السعودية البيضاء المهذبة، وأبقِ المصطلحات التقنية كما هي.'
  };
  const normalize = (s) => String(s || '').toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي');

  function dialectLine(dialect, lang) {
    if (lang === 'en') return 'Write the final answer in clear English.';
    return DIALECTS[dialect] || DIALECTS.msa;
  }

  /* استخراج اختصارات الأوامر مثل /devil مع تجاهل الروابط (https://...) ومسارات الملفات (~/.claude/...) */
  function extractCommands(text, commands) {
    const raw = String(text || '');
    const catalog = Array.isArray(commands) ? commands : [];
    const byId = new Map(catalog.map(c => [String(c.id || '').toLowerCase(), c]));
    const found = [];
    const seen = new Set();
    const unknown = [];
    const tokenRe = /(^|[\s،,.;:()[\]{}"'«»])\/([a-z][a-z0-9_-]*)/gi;
    let clean = raw.replace(tokenRe, (full, pre, name) => {
      const key = String(name || '').toLowerCase();
      if (byId.has(key)) {
        if (!seen.has(key)) { seen.add(key); found.push(byId.get(key)); }
        return pre;
      }
      unknown.push(key);
      return full;
    });
    clean = clean.replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    return { cleanText: clean, found, unknown };
  }

  /* توليد كتلة تعليمات الاختصارات.
     mode: 'expanded' (الافتراضي — يعمل في كل المنصات) أو 'hybrid' (يبقي وسم /cmd لـ Claude وأدوات CLI) */
  function expandCommands(found, lang, mode) {
    if (!Array.isArray(found) || !found.length) return [];
    const en = lang === 'en';
    const hybrid = mode === 'hybrid';
    const out = [en ? 'Active command directives:' : 'توجيهات الأوامر المفعّلة:'];
    found.forEach((cmd) => {
      const body = en ? (cmd.en || cmd.ar || cmd.benefit || '') : (cmd.ar || cmd.benefit || '');
      const tag = hybrid ? `/${cmd.id} — ` : `/${cmd.id} (${en ? cmd.id : (cmd.title || cmd.id)}): `;
      out.push(`- ${tag}${body}`);
    });
    return out;
  }

  /* opts: {lang,dialect,task,extra,platform,domain,skill,attachments:[string],commands:[obj],commandMode:'expanded'|'hybrid'} */
  function build(o) {
    const en = o.lang === 'en', rawTask = (o.task || '').trim(), extra = (o.extra || '').trim();
    const att = o.attachments || [], sk = o.skill;
    const cmdRes = Array.isArray(o.commands) && o.commands.length
      ? extractCommands(rawTask, o.commands)
      : { cleanText: rawTask, found: [], unknown: [] };
    const task = cmdRes.cleanText;
    const cmdLines = expandCommands(cmdRes.found, o.lang, o.commandMode || 'expanded');
    const L = [];
    if (en) {
      L.push('Task:', task || '[Describe the task clearly]', '', 'Context:', `- Target platform: ${o.platform}`, `- Domain: ${o.domain}`);
      if (sk) { L.push(`- Linked skill: ${sk.name}`); if (sk.install_cmd) L.push(`- Skill install reference: ${sk.install_cmd}`); }
      if (extra) L.push('', 'Extra details:', extra);
      if (cmdLines.length) L.push('', ...cmdLines);
      if (att.length) L.push('', `Attachments (${att.length}): ${att.join('; ')}`, 'Attach them manually if they do not transfer.');
      L.push('', 'Instructions:', '1. Do the task directly using the context above.', '2. If key information is missing, ask a few specific questions only.', '3. Give a practical, well-organized, actionable result.');
    } else {
      L.push('المهمة المطلوبة:', task || '[اكتب المهمة هنا بوضوح]', '', 'سياق التنفيذ:', `- المنصة المستهدفة: ${o.platform}`, `- المجال: ${o.domain}`);
      if (sk) { L.push(`- مهارة مرتبطة: ${sk.name}`); if (sk.install_cmd) L.push(`- أمر/تثبيت مرجعي للمهارة: ${sk.install_cmd}`); if (sk.run_instruction) L.push(`- إرشاد المهارة: ${sk.run_instruction}`); }
      if (extra) L.push('', 'تفاصيل إضافية من المستخدم:', extra);
      if (cmdLines.length) L.push('', ...cmdLines);
      if (att.length) L.push('', `مرفقات مضافة داخل المنصة (${att.length}):`, ...att.map((a, i) => `${i + 1}. ${a}`), 'ملاحظة: إن لم تصل المرفقات للمنصة الأخرى، أرفقها يدوياً قبل الإرسال.');
      L.push('', 'المطلوب من المساعد:', '1. نفّذ المهمة مباشرة بناءً على السياق أعلاه.', '2. إذا نقصت معلومة جوهرية، اسأل أسئلة محددة وقليلة فقط.', '3. قدّم الناتج بشكل عملي ومنظم وقابل للتطبيق.');
    }
    L.push(`4. ${dialectLine(o.dialect, o.lang)}`);
    return L.join('\n');
  }

  /* يختار القاعدة الأعلى درجة (مجموع أطوال الكلمات المطابقة × وزن القاعدة اختيارياً) بدل أول تطابق. */
  function route(task, rules) {
    const n = normalize(task); let best = null, bestScore = 0;
    (rules || []).forEach((r) => {
      const score = (r.words || []).reduce((s, w) => { const nw = normalize(w); return n.includes(nw) ? s + nw.length : s; }, 0) * (r.weight || 1);
      if (score > bestScore) { best = r; bestScore = score; }
    });
    return best;
  }
  return { build, route, normalize, dialectLine, extractCommands, expandCommands, DIALECTS };
});
