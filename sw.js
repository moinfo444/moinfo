const V = 'moinfo-v2.9.10';
const SHELL = ['./', 'index.html', 'styles.css', 'backend/local-agent-client.js', 'app.js', 'dashboard.js', 'marketing.js', 'extras.js', 'js/embedded-data.js', 'js/security-core.js', 'js/prompt-core.js', 'js/commands-ui.js', 'js/workspaces-ui.js', 'js/device-view.js', 'js/start-panel.js', 'js/marketing-analyzer.js', 'marketing-analyzer/index.html', 'virtual-company/index.html', 'cv-studio/index.html', 'data/workspaces.json', 'data/design_commands.json', 'data/marketing_commands.json', 'data/webdev_commands.json', 'data/apps_commands.json', 'data/edu_commands.json', 'data/commands.json', 'data/providers.json', 'data/templates.json', 'data/router_rules.json', 'verified_plugins.json', 'providers_catalog.json', 'manifest.webmanifest', 'icon.svg'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; let u; try { u = new URL(r.url); } catch { return; } if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res && res.ok && res.status === 200) { const copy = res.clone(); caches.open(V).then(c => c.put(r, copy)).catch(() => {}); } return res; }).catch(() => caches.match(r)));
});
