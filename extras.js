/* القوالب الجاهزة + مسارات البدء + المشاركة + تثبيت PWA. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);

  function applyTemplate(t) {
    if (!t) return;
    if ($('templateSelect')) $('templateSelect').value = t.id;
    if ($('taskInput')) $('taskInput').value = t.task;
    if ($('domainSelect') && [...$('domainSelect').options].some(o => o.value === t.domain)) {
      $('domainSelect').value = t.domain;
      $('domainSelect').dispatchEvent(new Event('change'));
    }
    $('taskInput')?.focus();
  }

  async function initTemplates() {
    const sel = $('templateSelect'); if (!sel) return;
    let data;
    try { data = await (await window.__moinfoFetch('data/templates.json')).json(); }
    catch (e) { data = (typeof window.getEmbeddedJson === 'function') ? window.getEmbeddedJson('data/templates.json') : null; }
    if (!data) { sel.disabled = true; return; }
    const templates = data.templates || [];
    const groups = data.groups || {};
    Object.entries(groups).forEach(([k, label]) => {
      const og = document.createElement('optgroup'); og.label = label;
      templates.filter(t => t.group === k).forEach(t => {
        const o = document.createElement('option'); o.value = t.id; o.textContent = t.title; og.append(o);
      });
      sel.append(og);
    });
    sel.addEventListener('change', () => {
      const t = templates.find(x => x.id === sel.value);
      applyTemplate(t);
    });
    document.querySelectorAll('[data-persona-template]').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = templates.find(x => x.id === btn.dataset.personaTemplate);
        if (t) { applyTemplate(t); if (typeof toast === 'function') toast(`تم تطبيق قالب: ${t.title}`); }
      });
    });
    const urlTpl = new URLSearchParams(location.search).get('template');
    if (urlTpl) {
      const t = templates.find(x => x.id === urlTpl);
      if (t) applyTemplate(t);
    }
  }

  function initShare() {
    $('shareWhatsappBtn')?.addEventListener('click', () => {
      const txt = ($('promptOutput')?.textContent || '').trim();
      if (!txt || txt.includes('سيظهر البرومت')) {
        if (typeof toast === 'function') toast('ولّد البرومت أولاً قبل المشاركة');
        return;
      }
      window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank', 'noopener,noreferrer');
    });
    $('copyTemplateLinkBtn')?.addEventListener('click', async () => {
      const tplId = $('templateSelect')?.value || '';
      const u = new URL(location.href);
      if (tplId) u.searchParams.set('template', tplId); else u.searchParams.delete('template');
      let ok = false;
      try { await navigator.clipboard.writeText(u.toString()); ok = true; } catch (e) {}
      if (typeof toast === 'function') toast(ok ? 'تم نسخ رابط المشاركة' : u.toString());
    });
  }

  function initPwaInstall() {
    let deferredPrompt = null;
    const btn = $('pwaInstallBtn');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (btn) btn.hidden = false;
    });
    btn?.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice.catch(() => {});
      deferredPrompt = null;
      btn.hidden = true;
    });
    window.addEventListener('appinstalled', () => { if (btn) btn.hidden = true; });
  }

  function boot() { initTemplates(); initShare(); initPwaInstall(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
