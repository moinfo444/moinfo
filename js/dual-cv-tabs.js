(function () {
  'use strict';
  const atsFrame = document.getElementById('cvAtsFrame');
  const infoFrame = document.getElementById('cvInfoFrame');
  const atsLink = document.getElementById('cvAtsFullLink');
  const infoLink = document.getElementById('cvInfoFullLink');
  let serverChecked = false;
  let serverOk = true;
  let blobBase = null;

  function resolveUrl() {
    try {
      const p = location.pathname;
      const base = p.endsWith('/') ? p : (p.split('/').pop().includes('.') ? p.slice(0, p.lastIndexOf('/') + 1) : p + '/');
      return new URL('cv-studio/index.html', location.origin + base).href;
    } catch {
      return './cv-studio/index.html';
    }
  }

  function getEmbeddedBlobUrl() {
    if (blobBase) return blobBase;
    const holder = document.getElementById('cvEmbeddedB64');
    if (!holder || !holder.textContent) return null;
    try {
      const bin = atob(holder.textContent.trim());
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const html = new TextDecoder('utf-8').decode(bytes);
      blobBase = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
      return blobBase;
    } catch {
      return null;
    }
  }

  async function ensureServer() {
    if (serverChecked) return serverOk;
    serverChecked = true;
    try {
      if (location.protocol === 'file:') { serverOk = false; return false; }
      const r = await fetch(resolveUrl(), { method: 'HEAD', cache: 'no-store' });
      serverOk = r.ok;
    } catch {
      serverOk = false;
    }
    return serverOk;
  }

  async function loadInto(frame, hash, fullLink) {
    if (!frame) return;
    if (frame.dataset.loadedHash === hash && frame.getAttribute('src') !== 'about:blank') return;
    const ok = await ensureServer();
    const target = ok ? (resolveUrl() + '#' + hash) : ((getEmbeddedBlobUrl() || resolveUrl()) + '#' + hash);
    if (fullLink) fullLink.href = target;
    frame.setAttribute('src', target);
    frame.dataset.loadedHash = hash;
  }

  document.querySelector('.tab-btn[data-tab="cvAtsTab"]')?.addEventListener('click', () => loadInto(atsFrame, 'ats', atsLink));
  document.querySelector('.tab-btn[data-tab="cvInfoTab"]')?.addEventListener('click', () => loadInto(infoFrame, 'cv', infoLink));
  document.getElementById('cvSwitchToInfoBtn')?.addEventListener('click', () => document.querySelector('.tab-btn[data-tab="cvInfoTab"]')?.click());
  document.getElementById('cvSwitchToAtsBtn')?.addEventListener('click', () => document.querySelector('.tab-btn[data-tab="cvAtsTab"]')?.click());
})();
