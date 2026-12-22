(function () {
  'use strict';

  function openHelpTab() {
    var btn = document.querySelector('.tab-btn[data-tab="helperTab"]');
    if (btn) {
      btn.click();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      var search = document.getElementById('helpSearchInput');
      if (search) setTimeout(function () { search.focus({ preventScroll: true }); }, 120);
    }
  }

  function gotoTarget(tabId, vcHash) {
    if (vcHash) {
      var vcBtn = document.querySelector('.tab-btn[data-tab="virtualCompanyTab"][data-vc-hash="' + vcHash + '"]');
      if (vcBtn) {
        vcBtn.click();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
    var btn = document.querySelector('.tab-btn[data-tab="' + tabId + '"]');
    if (btn) {
      btn.click();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function normalizeAr(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .trim();
  }

  function initHelpCenter() {
    var headerBtn = document.getElementById('headerHelpBtn');
    if (headerBtn) {
      headerBtn.addEventListener('click', openHelpTab);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'F1' && !e.ctrlKey && !e.altKey && !e.metaKey) {
        e.preventDefault();
        openHelpTab();
      }
    });

    var acc = document.getElementById('helperAccordion');
    if (!acc) return;
    var items = Array.prototype.slice.call(acc.querySelectorAll('.acc-item'));
    var searchInput = document.getElementById('helpSearchInput');
    var clearBtn = document.getElementById('helpSearchClearBtn');
    var countEl = document.getElementById('helpSearchCount');
    var emptyEl = document.getElementById('helpEmptyState');
    var catBtns = Array.prototype.slice.call(document.querySelectorAll('[data-help-cat]'));
    var expandBtn = document.getElementById('helpExpandAllBtn');
    var collapseBtn = document.getElementById('helpCollapseAllBtn');

    var activeCat = 'all';

    function applyFilter() {
      var q = normalizeAr(searchInput ? searchInput.value : '');
      var shown = 0;

      items.forEach(function (item) {
        var cat = item.getAttribute('data-cat') || 'all';
        var catOk = activeCat === 'all' || cat === activeCat;
        var text = normalizeAr(item.textContent);
        var qOk = !q || text.indexOf(q) !== -1;
        var visible = catOk && qOk;
        item.hidden = !visible;
        if (visible) {
          shown++;
          if (q) item.classList.add('open');
        }
      });

      if (countEl) {
        countEl.textContent = 'يظهر ' + shown + ' من ' + items.length + ' قسم';
      }
      if (emptyEl) {
        emptyEl.hidden = shown !== 0;
      }
      if (clearBtn) {
        clearBtn.hidden = !(searchInput && searchInput.value.trim().length > 0);
      }
    }

    if (searchInput) {
      searchInput.addEventListener('input', applyFilter);
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (searchInput) searchInput.value = '';
        activeCat = 'all';
        catBtns.forEach(function (b) {
          b.setAttribute('aria-pressed', b.getAttribute('data-help-cat') === 'all' ? 'true' : 'false');
          b.classList.toggle('is-active', b.getAttribute('data-help-cat') === 'all');
        });
        applyFilter();
      });
    }

    catBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCat = btn.getAttribute('data-help-cat') || 'all';
        catBtns.forEach(function (b) {
          var isOn = b === btn;
          b.setAttribute('aria-pressed', isOn ? 'true' : 'false');
          b.classList.toggle('is-active', isOn);
        });
        applyFilter();
      });
    });

    if (expandBtn) {
      expandBtn.addEventListener('click', function () {
        items.forEach(function (it) { if (!it.hidden) it.classList.add('open'); });
      });
    }
    if (collapseBtn) {
      collapseBtn.addEventListener('click', function () {
        items.forEach(function (it) { it.classList.remove('open'); });
      });
    }

    var jumpBtns = Array.prototype.slice.call(document.querySelectorAll('[data-help-goto]'));
    jumpBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        gotoTarget(btn.getAttribute('data-help-goto'), btn.getAttribute('data-vc-hash'));
      });
    });

    applyFilter();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHelpCenter);
  } else {
    initHelpCenter();
  }
})();
