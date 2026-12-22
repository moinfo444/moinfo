/* moinfo AI Pro — مساحات العمل التخصصية المستقلة (التصميم والمونتاج، الويب، التطبيقات، المعلمون والطلاب). */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const PACK_CAT_LABELS = {
    design: { all: 'الكل (50)', image: 'صور وتصوير', print: 'طباعة وجرافيك', brand: 'شعار وهوية', video: 'مونتاج وفيديو', motion: 'موشن جرافيك', color: 'إضاءة وألوان', '3d': '3D وصوت' },
    webdev: { all: 'الكل (50)', layout: 'تخطيط وتصميم', code: 'كود HTML/CSS/JS', quality: 'جودة وأمان وSEO', page: 'صفحات جاهزة', deploy: 'نشر وأرشفة', ui: 'تجربة مستخدم UI' },
    apps: { all: 'الكل (50)', arch: 'معمارية وتخطيط', coding: 'برمجة نظيفة', test: 'اختبار وجودة', sec: 'أمان وخصوصية', ai: 'ذكاء وأتمتة', docs: 'توثيق ونشر', biz: 'نمو وربحية' },
    edu: { all: 'الكل (50)', teach: 'المعلمون والتدريس', exam: 'الاختبارات والتقويم', study: 'المذاكرة والتلخيص', write: 'البحث والكتابة', lang: 'اللغات والترجمة', stem: 'مشاريع وتجارب', plan: 'جداول ومذاكرة' }
  };

  let WORKSPACES = {};
  let PACKS = { design: [], webdev: [], apps: [], edu: [], general: [] };
  let PROVIDERS_DATA = {};
  let PLUGINS_DATA = [];

  const getLang = () => (typeof getPromptLang === 'function' ? getPromptLang() : 'ar');
  const getDialect = () => (typeof getPromptDialect === 'function' ? getPromptDialect() : 'msa');
  const getMode = () => (window.SlashCommands ? window.SlashCommands.getMode() : 'expanded');

  async function copy(text) {
    if (typeof copyTextToClipboard === 'function') return copyTextToClipboard(text);
    try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
  }

  function resolveProviders(cfg) {
    const src = (typeof PROVIDERS !== 'undefined' && Object.keys(PROVIDERS).length > 5) ? PROVIDERS : PROVIDERS_DATA;
    const entries = Object.entries(src);
    const keySet = new Set(cfg.providerKeys || []);
    const typeSet = new Set(cfg.providerTypes || []);
    const matched = entries.filter(([k, p]) => keySet.has(k) || (cfg.commandSource === 'design' && typeSet.has(p.type)));
    if (matched.length) return matched;
    return entries.filter(([, p]) => typeSet.has(p.type));
  }

  function resolvePlugins(cfg) {
    const src = (typeof PLUGINS !== 'undefined' && Array.isArray(PLUGINS) && PLUGINS.length) ? PLUGINS : PLUGINS_DATA;
    const cats = new Set(cfg.pluginCategories || []);
    return src.filter(p => p && cats.has(p.category));
  }

  function resolveCommands(cfg) {
    const key = cfg.commandSource || 'general';
    if (Array.isArray(PACKS[key]) && PACKS[key].length) return PACKS[key];
    return window.SlashCommands && window.SlashCommands.getPack ? window.SlashCommands.getPack(key) : [];
  }

  function makeEl(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  function renderWorkspace(cfg) {
    const host = $(cfg.id);
    if (!host) return;
    host.replaceChildren();

    const commands = resolveCommands(cfg);
    const cmdById = new Map(commands.map(c => [c.id, c]));
    const providers = resolveProviders(cfg);
    const plugins = resolvePlugins(cfg);

    let selectedProvider = (providers.find(([k]) => k === cfg.defaultProvider) || providers[0] || ['chatgpt', { title: 'ChatGPT', url: 'https://chatgpt.com/' }])[0];
    let selectedSkill = null;
    let activeDesignCat = 'all';

    // Header Card
    const card = makeEl('div', 'card ws-card');
    const head = makeEl('div', 'section-heading');
    const hWrap = makeEl('div');
    hWrap.append(makeEl('div', 'eyebrow', cfg.eyebrow), makeEl('h2', 'ws-title', cfg.title), makeEl('p', 'muted-sm', cfg.subtitle));
    const stats = makeEl('div', 'ws-mini-stats');
    stats.append(
      makeEl('span', 'tag safe', `${providers.length} منصة`),
      makeEl('span', 'tag', `${commands.length} اختصار`),
      makeEl('span', 'tag', `${plugins.length} مهارة/بلاجن`)
    );
    head.append(hWrap, stats);
    card.append(head);

    // Templates strip
    if (Array.isArray(cfg.templates) && cfg.templates.length) {
      const tplRow = makeEl('div', 'persona-bar');
      tplRow.append(makeEl('span', 'persona-label', 'قوالب سريعة:'));
      cfg.templates.forEach(t => {
        const b = makeEl('button', 'persona-chip', t.title);
        b.type = 'button';
        b.addEventListener('click', () => {
          ta.value = t.task;
          ta.focus();
          if (typeof toast === 'function') toast(`تم تطبيق: ${t.title}`);
        });
        tplRow.append(b);
      });
      card.append(tplRow);
    }

    // Two-column workspace layout
    const grid = makeEl('div', 'grid-2 ws-grid');

    // Column 1: Prompt builder
    const buildBox = makeEl('div', 'card ws-subcard');
    buildBox.append(makeEl('h3', 'ws-sub-h', '1) اصنع البرومت التخصصي'));

    const ctrl = makeEl('div', 'controls-bar');
    const pWrap = makeEl('div');
    pWrap.append(makeEl('label', '', 'المنصة المناسبة للتخصص'));
    const pSel = makeEl('select');
    providers.forEach(([k, p]) => {
      const o = makeEl('option', '', `${p.icon || '🤖'} ${p.title}`);
      o.value = k;
      if (k === selectedProvider) o.selected = true;
      pSel.append(o);
    });
    pSel.addEventListener('change', () => { selectedProvider = pSel.value; });
    pWrap.append(pSel);

    const sWrap = makeEl('div');
    sWrap.append(makeEl('label', '', 'مهارة / بلاجن مرفق (اختياري)'));
    const sSel = makeEl('select');
    sSel.append(Object.assign(makeEl('option', '', '— بدون مهارة —'), { value: '' }));
    plugins.forEach((p, i) => {
      const o = makeEl('option', '', p.name);
      o.value = String(i);
      sSel.append(o);
    });
    sSel.addEventListener('change', () => {
      selectedSkill = sSel.value === '' ? null : plugins[Number(sSel.value)] || null;
    });
    sWrap.append(sSel);
    ctrl.append(pWrap, sWrap);
    buildBox.append(ctrl);

    // Quick slash chips
    const qBar = makeEl('div', 'slash-bar');
    qBar.append(makeEl('span', 'slash-label', 'اختصارات سريعة:'));
    (cfg.quickCommands || []).forEach(id => {
      const c = cmdById.get(id);
      if (!c) return;
      const b = makeEl('button', 'slash-chip', `${c.icon || '⚡'} /${c.id}`);
      b.type = 'button';
      b.title = `${c.title}: ${c.benefit || ''}`;
      b.addEventListener('click', () => {
        if (window.SlashCommands) window.SlashCommands.insertInto(ta, c.id, false);
        if (typeof toast === 'function') toast(`أُضيف /${c.id}`);
      });
      qBar.append(b);
    });
    buildBox.append(qBar);

    buildBox.append(makeEl('label', '', 'اكتب طلبك (اكتب / لاقتراح الاختصارات)'));
    const ta = makeEl('textarea');
    ta.placeholder = cfg.placeholder || 'اكتب طلبك هنا...';
    ta.rows = 4;
    buildBox.append(ta);

    if (window.SlashCommands && window.SlashCommands.attachAutocomplete) {
      window.SlashCommands.attachAutocomplete(ta, () => commands);
    }

    const out = makeEl('div', 'output-box readonly-box', 'سيظهر البرومت الجاهز هنا بعد الضغط على «توليد البرومت».');

    const btnRow = makeEl('div', 'btn-row');
    const genBtn = makeEl('button', 'primary-action', '⚡ توليد البرومت ونسخه');
    const openBtn = makeEl('button', 'pink', '🌐 فتح المنصة');
    const waBtn = makeEl('button', 'secondary mini-action-btn', '💬 واتساب');

    function generatePrompt() {
      const pEntry = providers.find(([k]) => k === selectedProvider) || providers[0];
      const pObj = pEntry ? pEntry[1] : { title: selectedProvider, url: 'https://chatgpt.com/' };
      const built = PromptCore.build({
        lang: getLang(),
        dialect: getDialect(),
        task: ta.value.trim(),
        platform: pObj.title,
        domain: cfg.title,
        skill: selectedSkill,
        commands,
        commandMode: getMode()
      });
      out.textContent = built;
      return { built, pObj };
    }

    genBtn.addEventListener('click', async () => {
      if (!ta.value.trim()) { if (typeof toast === 'function') toast('اكتب طلبك أولاً'); ta.focus(); return; }
      const { built } = generatePrompt();
      const ok = await copy(built);
      if (typeof toast === 'function') toast(ok ? 'تم توليد البرومت ونسخه' : 'تم التوليد — انسخه يدوياً');
    });
    openBtn.addEventListener('click', async () => {
      const { built, pObj } = generatePrompt();
      await copy(built);
      if (pObj.url) window.open(pObj.url, '_blank', 'noopener,noreferrer');
      if (typeof toast === 'function') toast(`تم فتح ${pObj.title} ونسخ البرومت`);
    });
    waBtn.addEventListener('click', () => {
      const txt = (out.textContent || '').trim();
      if (!txt || txt.includes('سيظهر البرومت')) { if (typeof toast === 'function') toast('ولّد البرومت أولاً'); return; }
      window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank', 'noopener,noreferrer');
    });

    btnRow.append(genBtn, openBtn, waBtn);
    buildBox.append(btnRow, out);

    // Column 2: Filtered platforms + skills/plugins
    const sideBox = makeEl('div', 'card ws-subcard');
    sideBox.append(makeEl('h3', 'ws-sub-h', `2) منصات التخصص (${providers.length})`));
    const pGrid = makeEl('div', 'ws-provider-chips');
    providers.forEach(([k, p]) => {
      const chip = makeEl('button', 'ws-plat-chip', `${p.icon || '🤖'} ${p.title}`);
      chip.type = 'button';
      chip.addEventListener('click', () => {
        selectedProvider = k;
        pSel.value = k;
        if (typeof toast === 'function') toast(`تم اختيار: ${p.title}`);
      });
      pGrid.append(chip);
    });
    sideBox.append(pGrid);

    sideBox.append(makeEl('h3', 'ws-sub-h ws-mt', `3) المهارات والبلاجنات (${plugins.length})`));
    const plList = makeEl('div', 'ws-plugins-list');
    if (!plugins.length) {
      plList.append(makeEl('p', 'muted-sm', 'لا توجد مهارات مخصصة لهذا القسم بعد — يمكنك الإضافة من تبويب «المهارات الجاهزة».'));
    } else {
      plugins.forEach((p, idx) => {
        const item = makeEl('div', 'ws-plugin-item');
        const info = makeEl('div');
        info.append(makeEl('strong', '', p.name), makeEl('small', 'muted-sm ws-block', p.safety_note || p.status || ''));
        const acts = makeEl('div', 'ws-plugin-acts');
        const linkBtn = makeEl('button', 'success mini-action-btn', 'ربط');
        linkBtn.type = 'button';
        linkBtn.addEventListener('click', () => {
          selectedSkill = p;
          sSel.value = String(idx);
          if (typeof toast === 'function') toast(`تم ربط المهارة: ${p.name}`);
        });
        const openA = makeEl('a', 'ws-ext-link', 'GitHub ↗');
        openA.href = p.repo; openA.target = '_blank'; openA.rel = 'noopener noreferrer';
        acts.append(linkBtn, openA);
        item.append(info, acts);
        plList.append(item);
      });
    }
    sideBox.append(plList);

    grid.append(buildBox, sideBox);
    card.append(grid);

    // Full 50 shortcuts catalog inside every specialty tab
    if (commands.length) {
      const catLabels = PACK_CAT_LABELS[cfg.commandSource] || { all: `الكل (${commands.length})` };
      const catCard = makeEl('div', 'card ws-subcard ws-mt');
      const cHead = makeEl('div', 'section-heading');
      cHead.append(
        makeEl('h3', 'ws-sub-h', `4) جميع اختصارات ${cfg.title} (${commands.length})`),
        makeEl('span', 'tag safe', 'فريدة دون تعارض — اضغط للإدراج')
      );
      catCard.append(cHead);

      const tools = makeEl('div', 'controls-bar');
      const searchIn = makeEl('input');
      searchIn.type = 'text';
      searchIn.placeholder = 'ابحث بالاختصار أو الوصف...';
      const catSel = makeEl('select');
      Object.entries(catLabels).forEach(([k, label]) => {
        const o = makeEl('option', '', label);
        o.value = k;
        catSel.append(o);
      });
      tools.append(searchIn, catSel);
      catCard.append(tools);

      const cGrid = makeEl('div', 'commands-grid ws-mt');
      function renderCatalogGrid() {
        cGrid.replaceChildren();
        const q = searchIn.value.trim().toLowerCase();
        const list = commands.filter(c => {
          if (activeDesignCat !== 'all' && c.category !== activeDesignCat) return false;
          if (q && !(`${c.id} ${c.title} ${c.benefit} ${c.ar} ${c.platform_label}`.toLowerCase().includes(q))) return false;
          return true;
        });
        if (!list.length) {
          cGrid.append(makeEl('div', 'muted-sm', 'لا توجد اختصارات مطابقة.'));
          return;
        }
        list.forEach(c => {
          const item = makeEl('div', 'cmd-card');
          const top = makeEl('div', 'cmd-card-top');
          top.append(makeEl('strong', '', `${c.icon || '✨'} /${c.id} — ${c.title}`));
          const badges = makeEl('div', 'cmd-badges');
          badges.append(
            makeEl('span', 'tag', catLabels[c.category] || c.category),
            makeEl('span', 'tag safe', c.platform_label || 'الكل')
          );
          top.append(badges);
          const ben = makeEl('p', 'muted-sm', c.benefit || '');
          ben.style.margin = '6px 0';
          const ins = makeEl('button', 'success mini-action-btn', '＋ إدراج في البرومت');
          ins.type = 'button';
          ins.addEventListener('click', () => {
            if (window.SlashCommands) window.SlashCommands.insertInto(ta, c.id, false);
            ta.scrollIntoView({ behavior: 'smooth', block: 'center' });
            if (typeof toast === 'function') toast(`أُضيف /${c.id}`);
          });
          item.append(top, ben, ins);
          cGrid.append(item);
        });
      }
      searchIn.addEventListener('input', renderCatalogGrid);
      catSel.addEventListener('change', () => { activeDesignCat = catSel.value; renderCatalogGrid(); });
      renderCatalogGrid();
      catCard.append(cGrid);
      card.append(catCard);
    }

    host.append(card);
  }

  function renderAll() {
    Object.values(WORKSPACES).forEach(renderWorkspace);
  }

  async function loadJson(url) {
    try {
      const r = await window.__moinfoFetch(url);
      if (r.ok) return await r.json();
    } catch {}
    return (typeof window.getEmbeddedJson === 'function') ? window.getEmbeddedJson(url) : null;
  }

  async function init() {
    try {
      const [w, d, c, wb, ap, ed, p, pl] = await Promise.all([
        loadJson('data/workspaces.json'),
        loadJson('data/design_commands.json'),
        loadJson('data/commands.json'),
        loadJson('data/webdev_commands.json'),
        loadJson('data/apps_commands.json'),
        loadJson('data/edu_commands.json'),
        loadJson('data/providers.json'),
        loadJson('verified_plugins.json')
      ]);
      WORKSPACES = (w && w.workspaces) || {};
      PACKS.design = (d && d.commands) || [];
      PACKS.general = (c && c.commands) || [];
      PACKS.webdev = (wb && wb.commands) || [];
      PACKS.apps = (ap && ap.commands) || [];
      PACKS.edu = (ed && ed.commands) || [];
      PROVIDERS_DATA = (p && p.providers) || {};
      PLUGINS_DATA = Array.isArray(pl) ? pl : [];
    } catch (e) { console.warn('workspaces init failed', e); }
    renderAll();
  }

  document.addEventListener('moinfo:ready', () => { if (Object.keys(WORKSPACES).length) renderAll(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
