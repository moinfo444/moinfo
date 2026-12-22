/* عرض الصفحة حسب الجهاز: كمبيوتر / تاب / موبايل.
   يعرض نسخة الصفحة نفسها داخل إطار بعرض الجهاز المختار فتتغير الأبعاد فعلاً. */
(() => {
  'use strict';
  const root = document.documentElement;
  let inFrame = false;
  try { inFrame = new URLSearchParams(location.search).get('frame') === '1'; } catch (e) {}
  if (inFrame) { root.classList.add('in-frame'); return; }

  const KEY = 'moinfo_device_v1';
  const WIDTH = { desktop: 1280, tablet: 820, mobile: 390 };
  const $ = (id) => document.getElementById(id);
  const bar = $('deviceSwitch'), stage = $('deviceStage'), box = $('deviceBox'), frame = $('deviceFrame'), iframe = $('deviceIframe');
  if (!bar || !stage || !box || !frame || !iframe) return;
  const buttons = Array.from(bar.querySelectorAll('[data-device]'));

  const nativeDevice = () => { const w = window.innerWidth; return w < 700 ? 'mobile' : (w < 1100 ? 'tablet' : 'desktop'); };
  let chosen = null;
  try { const s = localStorage.getItem(KEY); if (WIDTH[s]) chosen = s; } catch (e) {}

  function layout(target) {
    const header = document.querySelector('header');
    const top = header ? header.getBoundingClientRect().height : 0;
    const availW = Math.max(240, window.innerWidth - 24);
    const availH = Math.max(320, window.innerHeight - top - 20);
    const w = WIDTH[target];
    const scale = Math.min(1, availW / w);
    box.style.height = availH + 'px';
    frame.style.width = w + 'px';
    frame.style.height = Math.round(availH / scale) + 'px';
    frame.style.transform = 'translateX(-50%) scale(' + scale + ')';
    frame.dataset.device = target;
  }

  function apply(save) {
    const native = nativeDevice();
    const target = chosen || native;
    buttons.forEach((b) => {
      const on = b.dataset.device === target;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    root.dataset.device = target;
    if (target === native) {
      root.classList.remove('device-framed');
      stage.hidden = true;
      return;
    }
    root.classList.add('device-framed');
    stage.hidden = false;
    if (!iframe.getAttribute('src')) iframe.setAttribute('src', location.pathname + '?frame=1');
    layout(target);
  }

  buttons.forEach((b) => b.addEventListener('click', () => {
    chosen = b.dataset.device;
    try { localStorage.setItem(KEY, chosen); } catch (e) {}
    apply();
  }));
  let timer = 0;
  window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(apply, 120); });
  apply();
})();
