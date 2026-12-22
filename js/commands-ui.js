/* moinfo AI Pro — واجهة اختصارات الأوامر (/devil وغيرها) لـ ChatGPT وGemini وClaude. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const CUSTOM_KEY = 'moinfo_custom_commands_v1';
  const MODE_KEY = 'moinfo_command_mode_v1';
  const CAT_LABELS = {
    all: 'الكل',
    thinking: 'تفكير ونقد',
    writing: 'كتابة وأسلوب',
    formatting: 'تنسيق المخرجات',
    learning: 'تبسيط وتعليم',
    store: 'متاجر (سلة/زد)',
    marketing: 'تسويق وSEO',
    dev: 'برمجة وأتمتة',
    productivity: 'بحث وإنتاجية'
  };
  const QUICK_IDS = ['devil', 'steps', 'table', 'short', 'eli5', 'store', 'seo', 'critic', 'questions', 'json'];

  let PACKS = { general: [], design: [], marketing: [], webdev: [], apps: [], edu: [] };
  let DEFAULT_COMMANDS = [];
  let DESIGN_COMMANDS = [];
  let CUSTOM_COMMANDS = [];
  let activePopup = null;
  let activeTextarea = null;
  let popupMatches = [];
  let popupIndex = 0;
  let modalCat = 'all';
  let modalPlatform = 'all';

  function loadCustom() {
    try {
      const arr = JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]');
      return Array.isArray(arr) ? arr.filter(c => c && c.id && c.ar) : [];
    } catch { return []; }
  }
  function saveCustom() {
    try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(CUSTOM_COMMANDS)); } catch {}
  }
  function getAll() {
    const map = new Map();
    DEFAULT_COMMANDS.forEach(c => map.set(c.id, c));
    CUSTOM_COMMANDS.forEach(c => map.set(c.id, { ...c, custom: true }));
    return [...map.values()];
  }
  function getDesignCommands() {
    return DESIGN_COMMANDS.slice();
  }
  function getPack(name) {
    return Array.isArray(PACKS[name]) ? PACKS[name].slice() : [];
  }
  function getAllWithDesign() {
    const map = new Map();
    Object.values(PACKS).forEach(arr => (arr || []).forEach(c => map.set(c.id, c)));
    CUSTOM_COMMANDS.forEach(c => map.set(c.id, { ...c, custom: true }));
    return [...map.values()];
  }
  function getMode() {
    try { return localStorage.getItem(MODE_KEY) === 'hybrid' ? 'hybrid' : 'expanded'; } catch { return 'expanded'; }
  }
  function setMode(v) {
    const next = v === 'hybrid' ? 'hybrid' : 'expanded';
    try { localStorage.setItem(MODE_KEY, next); } catch {}
    const sel = $('slashModeSelect'); if (sel) sel.value = next;
  }

  function insertCommandInto(ta, cmdId, replaceToken) {
    if (!ta) return;
    const token = `/${cmdId}`;
    const start = ta.selectionStart ?? ta.value.length;
    const end = ta.selectionEnd ?? ta.value.length;
    if (replaceToken) {
      const before = ta.value.slice(0, start);
      const m = before.match(/(^|[\s،,.;:()[\]{}"'«»])\/([a-z0-9_-]*)$/i);
      if (m) {
        const cut = start - (m[2].length + 1);
        ta.value = ta.value.slice(0, cut) + token + ' ' + ta.value.slice(end);
        const pos = cut + token.length + 1;
        ta.setSelectionRange(pos, pos);
        ta.focus();
        return;
      }
    }
    const needsSpace = ta.value.length > 0 && !/\s$/.test(ta.value);
    ta.value = ta.value + (needsSpace ? ' ' : '') + token + ' ';
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
  }

  function renderQuickBar() {
    const bar = $('slashQuickBar');
    if (!bar) return;
    const all = getAll();
    const byId = new Map(all.map(c => [c.id, c]));
    bar.replaceChildren();
    const lbl = document.createElement('span');
    lbl.className = 'slash-label';
    lbl.textContent = 'اختصارات سريعة:';
    bar.append(lbl);
    QUICK_IDS.forEach(id => {
      const c = byId.get(id);
      if (!c) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'slash-chip';
      b.title = `${c.title} — ${c.platform_label || 'الكل'}: ${c.benefit || ''}`;
      b.textContent = `${c.icon || '⚡'} /${c.id}`;
      b.addEventListener('click', () => {
        insertCommandInto($('taskInput'), c.id, false);
        if (typeof toast === 'function') toast(`أُضيف /${c.id} (${c.title})`);
      });
      bar.append(b);
    });
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'slash-chip slash-chip-all';
    more.textContent = `📚 كل الاختصارات (${all.length})`;
    more.addEventListener('click', openModal);
    bar.append(more);
  }

  function ensurePopup() {
    if (activePopup) return activePopup;
    const el = document.createElement('div');
    el.id = 'slashAutocomplete';
    el.className = 'slash-popup';
    el.hidden = true;
    el.setAttribute('role', 'listbox');
    document.body.append(el);
    activePopup = el;
    return el;
  }

  function hidePopup() {
    if (activePopup) activePopup.hidden = true;
    popupMatches = [];
    popupIndex = 0;
  }

  function showPopup(ta, query, listOverride) {
    const all = Array.isArray(listOverride) ? listOverride : getAll();
    const q = (query || '').toLowerCase();
    popupMatches = all.filter(c =>
      !q || c.id.toLowerCase().includes(q) || (c.title || '').toLowerCase().includes(q) || (c.benefit || '').toLowerCase().includes(q)
    ).slice(0, 8);
    if (!popupMatches.length) { hidePopup(); return; }
    popupIndex = Math.min(popupIndex, popupMatches.length - 1);
    activeTextarea = ta;
    const pop = ensurePopup();
    pop.replaceChildren();
    popupMatches.forEach((c, idx) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'slash-item' + (idx === popupIndex ? ' active' : '');
      row.setAttribute('role', 'option');
      const head = document.createElement('div');
      head.className = 'slash-item-head';
      const strong = document.createElement('strong');
      strong.textContent = `${c.icon || '⚡'} /${c.id} — ${c.title}`;
      const plat = document.createElement('span');
      plat.className = 'slash-item-plat';
      plat.textContent = c.platform_label || 'الكل';
      head.append(strong, plat);
      const desc = document.createElement('small');
      desc.textContent = c.benefit || c.ar || '';
      row.append(head, desc);
      row.addEventListener('mousedown', (e) => {
        e.preventDefault();
        insertCommandInto(ta, c.id, true);
        hidePopup();
      });
      pop.append(row);
    });
    const rect = ta.getBoundingClientRect();
    pop.style.left = Math.max(8, Math.min(window.innerWidth - 360, rect.left)) + 'px';
    pop.style.top = (rect.bottom + window.scrollY + 4) + 'px';
    pop.style.width = Math.min(Math.max(280, rect.width), 460) + 'px';
    pop.hidden = false;
  }

  function attachAutocomplete(ta, listProvider) {
    if (!ta) return;
    const getList = () => typeof listProvider === 'function' ? listProvider() : getAll();
    ta.addEventListener('input', () => {
      const pos = ta.selectionStart ?? ta.value.length;
      const before = ta.value.slice(0, pos);
      const m = before.match(/(^|[\s،,.;:()[\]{}"'«»])\/([a-z0-9_-]*)$/i);
      if (m) showPopup(ta, m[2], getList());
      else hidePopup();
    });
    ta.addEventListener('keydown', (e) => {
      if (!activePopup || activePopup.hidden || activeTextarea !== ta) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        popupIndex = (popupIndex + 1) % popupMatches.length;
        showPopup(ta, (ta.value.slice(0, ta.selectionStart).match(/\/([a-z0-9_-]*)$/i) || ['', ''])[1], getList());
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        popupIndex = (popupIndex - 1 + popupMatches.length) % popupMatches.length;
        showPopup(ta, (ta.value.slice(0, ta.selectionStart).match(/\/([a-z0-9_-]*)$/i) || ['', ''])[1], getList());
      } else if ((e.key === 'Enter' || e.key === 'Tab') && !e.ctrlKey && !e.metaKey) {
        const picked = popupMatches[popupIndex];
        if (picked) { e.preventDefault(); insertCommandInto(ta, picked.id, true); hidePopup(); }
      } else if (e.key === 'Escape') {
        hidePopup();
      }
    });
    ta.addEventListener('blur', () => setTimeout(hidePopup, 140));
  }

  function copyText(txt) {
    if (typeof copyTextToClipboard === 'function') return copyTextToClipboard(txt);
    return navigator.clipboard ? navigator.clipboard.writeText(txt).then(() => true).catch(() => false) : Promise.resolve(false);
  }

  function renderModalList() {
    const list = $('commandsGrid');
    const countEl = $('commandsTotalCount');
    const all = getAll();
    if (countEl) countEl.textContent = String(all.length);
    if (!list) return;
    const q = ($('cmdSearchInput')?.value || '').trim().toLowerCase();
    const filtered = all.filter(c => {
      if (modalCat !== 'all' && c.category !== modalCat) return false;
      if (modalPlatform !== 'all' && !(c.platforms || ['claude', 'chatgpt', 'gemini']).includes(modalPlatform)) return false;
      if (q && !(`${c.id} ${c.title} ${c.benefit} ${c.ar} ${c.platform_label}`.toLowerCase().includes(q))) return false;
      return true;
    });
    list.replaceChildren();
    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'muted-sm';
      empty.textContent = 'لا توجد اختصارات مطابقة.';
      list.append(empty);
      return;
    }
    filtered.forEach(c => {
      const card = document.createElement('div');
      card.className = 'cmd-card';
      const top = document.createElement('div');
      top.className = 'cmd-card-top';
      const title = document.createElement('strong');
      title.textContent = `${c.icon || '⚡'} /${c.id} — ${c.title}`;
      const badges = document.createElement('div');
      badges.className = 'cmd-badges';
      const catB = document.createElement('span');
      catB.className = 'tag';
      catB.textContent = CAT_LABELS[c.category] || c.category;
      const platB = document.createElement('span');
      platB.className = 'tag safe';
      platB.textContent = c.platform_label || 'الكل';
      badges.append(catB, platB);
      top.append(title, badges);
      const ben = document.createElement('p');
      ben.className = 'muted-sm';
      ben.style.margin = '6px 0';
      ben.textContent = c.benefit || '';
      const dir = document.createElement('div');
      dir.className = 'card-cmd-preview';
      dir.textContent = c.ar || '';
      const acts = document.createElement('div');
      acts.className = 'card-actions-bar';
      const insBtn = document.createElement('button');
      insBtn.type = 'button';
      insBtn.className = 'success mini-action-btn';
      insBtn.textContent = '＋ إدراج في البرومت';
      insBtn.addEventListener('click', () => {
        if (typeof switchTab === 'function') switchTab('chatTab');
        insertCommandInto($('taskInput'), c.id, false);
        closeModal();
        if (typeof toast === 'function') toast(`أُضيف /${c.id}`);
      });
      const cpBtn = document.createElement('button');
      cpBtn.type = 'button';
      cpBtn.className = 'secondary mini-action-btn';
      cpBtn.textContent = '📋 نسخ التعليمات';
      cpBtn.addEventListener('click', async () => {
        const ok = await copyText(`/${c.id} — ${c.title}\n${c.ar}`);
        if (typeof toast === 'function') toast(ok ? `تم نسخ تعليمات /${c.id}` : 'تعذر النسخ');
      });
      acts.append(insBtn, cpBtn);
      if (c.custom) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'danger mini-action-btn';
        delBtn.textContent = 'حذف';
        delBtn.addEventListener('click', () => {
          CUSTOM_COMMANDS = CUSTOM_COMMANDS.filter(x => x.id !== c.id);
          saveCustom();
          renderQuickBar();
          renderModalList();
          if (typeof toast === 'function') toast(`تم حذف /${c.id}`);
        });
        acts.append(delBtn);
      }
      card.append(top, ben, dir, acts);
      list.append(card);
    });
  }

  function openModal() {
    renderModalList();
    $('commandsModal')?.classList.add('open');
  }
  function closeModal() {
    $('commandsModal')?.classList.remove('open');
  }

  function addCustomCommand() {
    const rawId = ($('newCmdId')?.value || '').trim().replace(/^\/+/, '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const title = ($('newCmdTitle')?.value || '').trim();
    const ar = ($('newCmdAr')?.value || '').trim();
    if (!rawId || !title || !ar) {
      if (typeof toast === 'function') toast('اكتب الاختصار والعنوان والتعليمات');
      return;
    }
    const category = $('newCmdCat')?.value || 'productivity';
    const platform = $('newCmdPlat')?.value || 'all';
    const platforms = platform === 'all' ? ['claude', 'chatgpt', 'gemini'] : [platform];
    const platLabel = platform === 'all' ? 'الكل' : platform === 'claude' ? 'Claude' : platform === 'chatgpt' ? 'ChatGPT' : 'Gemini';
    CUSTOM_COMMANDS = [{
      id: rawId, title, icon: '✨', category, platforms, platform_label: platLabel,
      benefit: ($('newCmdBenefit')?.value || '').trim() || ar.slice(0, 90),
      ar, en: ($('newCmdEn')?.value || '').trim() || ar, custom: true
    }, ...CUSTOM_COMMANDS.filter(c => c.id !== rawId)];
    saveCustom();
    ['newCmdId', 'newCmdTitle', 'newCmdBenefit', 'newCmdAr', 'newCmdEn'].forEach(id => { if ($(id)) $(id).value = ''; });
    renderQuickBar();
    renderModalList();
    if (typeof toast === 'function') toast(`تم حفظ الاختصار /${rawId}`);
  }

  function exportCommands() {
    const blob = new Blob([JSON.stringify({ version: 1, commands: CUSTOM_COMMANDS }, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `slash_commands_${Date.now()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (typeof toast === 'function') toast(`تم تصدير ${CUSTOM_COMMANDS.length} اختصار مخصص`);
  }

  function importCommands(ev) {
    const file = ev?.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.commands) ? parsed.commands : null);
        if (!arr) throw new Error('bad');
        const map = new Map(CUSTOM_COMMANDS.map(c => [c.id, c]));
        let added = 0;
        arr.forEach(c => {
          const id = String(c?.id || '').replace(/^\/+/, '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
          if (!id || !c?.ar) return;
          map.set(id, { ...c, id, title: String(c.title || id), custom: true });
          added++;
        });
        CUSTOM_COMMANDS = [...map.values()];
        saveCustom();
        renderQuickBar();
        renderModalList();
        if (typeof toast === 'function') toast(`تم استيراد ${added} اختصار`);
      } catch {
        if (typeof toast === 'function') toast('ملف الاختصارات غير صالح');
      }
    };
    reader.readAsText(file);
    ev.target.value = '';
  }

  async function init() {
    CUSTOM_COMMANDS = loadCustom();
    try {
      const files = [
        ['general', 'data/commands.json'],
        ['design', 'data/design_commands.json'],
        ['marketing', 'data/marketing_commands.json'],
        ['webdev', 'data/webdev_commands.json'],
        ['apps', 'data/apps_commands.json'],
        ['edu', 'data/edu_commands.json']
      ];
      await Promise.all(files.map(async ([k, url]) => {
        try {
          const r = await window.__moinfoFetch(url);
          if (r.ok) { const d = await r.json(); if (Array.isArray(d.commands)) { PACKS[k] = d.commands; return; } }
        } catch {}
        const embedded = (typeof window.getEmbeddedJson === 'function') ? window.getEmbeddedJson(url) : null;
        if (embedded && Array.isArray(embedded.commands)) PACKS[k] = embedded.commands;
      }));
      DEFAULT_COMMANDS = PACKS.general;
      DESIGN_COMMANDS = PACKS.design;
    } catch {}
    const modeSel = $('slashModeSelect');
    if (modeSel) {
      modeSel.value = getMode();
      modeSel.addEventListener('change', () => setMode(modeSel.value));
    }
    renderQuickBar();
    attachAutocomplete($('taskInput'), () => getAll());
    attachAutocomplete($('mkTask'), () => getPack('marketing').concat(CUSTOM_COMMANDS));
    $('openCommandsModalBtn')?.addEventListener('click', openModal);
    $('openCommandsFromSidebar')?.addEventListener('click', openModal);
    $('closeCommandsModal')?.addEventListener('click', closeModal);
    $('commandsModal')?.addEventListener('click', (e) => { if (e.target === $('commandsModal')) closeModal(); });
    $('cmdSearchInput')?.addEventListener('input', renderModalList);
    $('cmdCategorySelect')?.addEventListener('change', (e) => { modalCat = e.target.value; renderModalList(); });
    $('cmdPlatformSelect')?.addEventListener('change', (e) => { modalPlatform = e.target.value; renderModalList(); });
    $('addCustomCmdBtn')?.addEventListener('click', addCustomCommand);
    $('exportCommandsBtn')?.addEventListener('click', exportCommands);
    $('importCommandsInput')?.addEventListener('change', importCommands);
  }

  window.SlashCommands = { getAll, getDesignCommands, getPack, getAllWithDesign, getMode, openModal, insertInto: insertCommandInto, attachAutocomplete };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
