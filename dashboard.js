/* moinfo AI Pro — Dashboard + local task router
   Suggestions are heuristic/local. No external AI request or API key is used. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);

  function refreshDashboardCounts() {
    const providers = typeof PROVIDERS !== 'undefined' ? Object.keys(PROVIDERS).length : 0;
    const skills = typeof PLUGINS !== 'undefined' && Array.isArray(PLUGINS) ? PLUGINS.length : 0;
    const workflows = typeof WORKFLOWS !== 'undefined' && Array.isArray(WORKFLOWS) ? WORKFLOWS.length : 0;
    const history = typeof PROMPT_HISTORY !== 'undefined' && Array.isArray(PROMPT_HISTORY) ? PROMPT_HISTORY.length : 0;
    if ($('dashProvidersCount')) $('dashProvidersCount').textContent = providers;
    if ($('dashSkillsCount')) $('dashSkillsCount').textContent = skills;
    if ($('dashWorkflowsCount')) $('dashWorkflowsCount').textContent = workflows;
    if ($('dashHistoryCount')) $('dashHistoryCount').textContent = history;
  }

  let rules = [];

  function routeTask() {
    const task = ($('routerTaskInput')?.value || '').trim();
    const result = $('routerResult');
    if (!task) {
      if (result) result.textContent = 'اكتب وصف المهمة أولاً حتى أتمكن من اقتراح المجال والمنصة.';
      $('routerTaskInput')?.focus();
      return;
    }
    const normalized = task.toLowerCase();
    const match = (typeof PromptCore !== 'undefined') ? PromptCore.route(task, rules) : null;
    const chosen = match || { domain: 'all', provider: 'chatgpt', reason: 'مهمة عامة؛ ابدأ بمساعد متعدد الاستخدامات ثم اختر الأداة المتخصصة عند الحاجة' };
    const provider = typeof PROVIDERS !== 'undefined' ? PROVIDERS[chosen.provider] : null;
    const providerName = provider?.title || chosen.provider;
    if (result) {
      result.replaceChildren();
      const heading = document.createElement('strong');
      heading.textContent = 'الاقتراح الأنسب للمهمة';
      const detail = document.createElement('p');
      detail.textContent = `المجال: ${chosen.domain === 'all' ? 'عام' : chosen.domain} — المنصة المقترحة: ${providerName}.`;
      const why = document.createElement('small');
      why.textContent = `سبب الاقتراح: ${chosen.reason}. هذا ترشيح مبني على كلمات المهمة وليس قراراً من نموذج ذكاء اصطناعي متصل.`;
      const use = document.createElement('button');
      use.type = 'button'; use.className = 'primary-action'; use.textContent = 'استخدام هذا الاقتراح في مولد الأوامر';
      use.addEventListener('click', () => {
        if ($('taskInput')) $('taskInput').value = task;
        if ($('domainSelect')) $('domainSelect').value = chosen.domain;
        if ($('providerSelect') && provider && [...$('providerSelect').options].some(o => o.value === chosen.provider)) {
          $('providerSelect').value = chosen.provider;
          if (typeof selectedProviderKey !== 'undefined') selectedProviderKey = chosen.provider;
          try { if (typeof STORAGE_KEYS !== 'undefined') localStorage.setItem(STORAGE_KEYS.selectedProvider, chosen.provider); } catch (_) {}
        }
        if (typeof switchTab === 'function') switchTab(chosen.domain === 'marketing' ? 'marketingTab' : 'chatTab');
        if (chosen.domain === 'marketing') { if ($('mkTask')) $('mkTask').value = task; $('mkTask')?.focus(); } else $('taskInput')?.focus();
      });
      result.append(heading, detail, why, use);
    }
  }

  function initDashboard() {
    window.__moinfoFetch('data/router_rules.json').then(r => r.json()).then(j => { if (Array.isArray(j.rules)) rules = j.rules; }).catch(() => {
    const embedded = (typeof window.getEmbeddedJson === 'function') ? window.getEmbeddedJson('data/router_rules.json') : null;
    if (embedded && Array.isArray(embedded.rules)) rules = embedded.rules;
  });
    refreshDashboardCounts();
    document.addEventListener('moinfo:ready', refreshDashboardCounts);
    $('routeTaskBtn')?.addEventListener('click', routeTask);
    $('settingsThemeBtn')?.addEventListener('click', () => $('themeToggle')?.click());
    $('providerSelect')?.addEventListener('change', (event) => {
      if (typeof selectedProviderKey !== 'undefined' && typeof PROVIDERS !== 'undefined' && PROVIDERS[event.target.value]) {
        selectedProviderKey = event.target.value;
        try { if (typeof STORAGE_KEYS !== 'undefined') localStorage.setItem(STORAGE_KEYS.selectedProvider, selectedProviderKey); } catch (_) {}
      }
    });
    const providerGrid = $('providerGrid');
    const markExternalCards = () => providerGrid?.querySelectorAll('.provider-card').forEach(card => {
      if (!card.querySelector('.provider-availability')) {
        const status = document.createElement('span'); status.className = 'provider-availability';
        status.textContent = 'رابط خارجي — غير متصل عبر API'; card.append(status);
      }
    });
    if (providerGrid && typeof MutationObserver !== 'undefined') {
      new MutationObserver(markExternalCards).observe(providerGrid, { childList: true });
      markExternalCards();
    }
    $('routerTaskInput')?.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) routeTask();
    });
    $('clearRouterBtn')?.addEventListener('click', () => {
      if ($('routerTaskInput')) $('routerTaskInput').value = '';
      if ($('routerResult')) $('routerResult').textContent = 'سيظهر هنا اقتراح المنصة والتخصص بعد تحليل المهمة.';
    });
    document.querySelectorAll('[data-go-tab]').forEach(button => {
      button.addEventListener('click', () => {
        if (typeof switchTab === 'function') switchTab(button.dataset.goTab);
      });
    });
    document.querySelectorAll('.tab-btn').forEach(button => button.addEventListener('click', () => {
      window.setTimeout(refreshDashboardCounts, 0);
    }));
    // Refresh counts after actions that commonly add/remove local records.
    ['saveNewPluginBtn','resetDefaultsBtn','exportWorkflowsBtn','saveWorkflowBtn','clearHistoryBtn'].forEach(id => {
      $(id)?.addEventListener('click', () => window.setTimeout(refreshDashboardCounts, 80));
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDashboard, { once: true });
  else initDashboard();
})();
