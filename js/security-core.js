/* أدوات تحقق وتنظيف مستقلة لا تعتمد على DOM ويمكن اختبارها في Node والمتصفح. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SecurityCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const NODE_TYPES = new Set([
    'trigger_manual', 'trigger_daily', 'generate_prompt', 'fetch_github',
    'find_skill', 'send_to_provider', 'shoutrrr_notify', 'notify'
  ]);
  const BROWSERS = new Set(['auto', 'chrome', 'edge', 'brave', 'vivaldi', 'opera', 'firefox', 'egolite']);
  const PROVIDER_TYPES = new Set(['text', 'image', 'video', 'audio', '3d', 'aws']);
  const WEBLLM_MODELS = new Set(['Llama-3.2-1B-Instruct-q4f16_1-MLC', 'Phi-3.5-mini-instruct-q4f16_1-MLC', 'gemma-2-2b-it-q4f16_1-MLC']);

  function text(value, max = 500) {
    return String(value == null ? '' : value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
  }

  function isSafeHttpUrl(raw) {
    try {
      const u = new URL(String(raw || '').trim());
      return u.protocol === 'https:' && !!u.hostname && !u.username && !u.password && u.href.length <= 2048;
    } catch (_) { return false; }
  }

  function isPrivateOrLoopbackHost(host) {
    const h = String(host || '').toLowerCase().replace(/^\[|\]$/g, '');
    if (h === 'localhost' || h.endsWith('.localhost') || h === '::1' || h.endsWith('.local')) return true;
    const m = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (!m) return false;
    const p = m.slice(1).map(Number);
    if (p.some(n => n < 0 || n > 255)) return false;
    return p[0] === 10 || p[0] === 127 ||
      (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
      (p[0] === 192 && p[1] === 168) ||
      (p[0] === 169 && p[1] === 254);
  }

  function normalizeApiBaseUrl(raw) {
    try {
      const u = new URL(String(raw || '').trim());
      if (!u.hostname || u.username || u.password || u.search || u.hash) {
        return { ok: false, error: 'الرابط غير صالح أو يحتوي بيانات دخول/معاملات غير مسموحة.' };
      }
      if (u.protocol !== 'https:' && !(u.protocol === 'http:' && isPrivateOrLoopbackHost(u.hostname))) {
        return { ok: false, error: 'استخدم HTTPS للمزود الخارجي. يسمح بـ HTTP فقط لعناوين الشبكة المحلية مثل localhost أو 192.168.x.x.' };
      }
      if (u.href.length > 500) return { ok: false, error: 'رابط API أطول من الحد المسموح.' };
      return { ok: true, url: u.href.replace(/\/+$/, '') };
    } catch (_) {
      return { ok: false, error: 'أدخل Base URL صحيحاً يبدأ بـ https:// أو عنوان خدمة محلية مسموح.' };
    }
  }

  function normalizeWebllmModel(value) {
    const model = text(value, 100);
    return WEBLLM_MODELS.has(model) ? model : 'Llama-3.2-1B-Instruct-q4f16_1-MLC';
  }

  function normalizeProvider(key, value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const id = text(key, 40).toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const title = text(value.title || id, 90);
    const rawUrl = text(value.url, 2048);
    let url;
    try { url = new URL(rawUrl); } catch (_) { return null; }
    if (!id || !title || url.protocol !== 'https:' || !url.hostname || url.username || url.password) return null;
    const type = PROVIDER_TYPES.has(value.type) ? value.type : 'text';
    return { key: id, provider: { title, url: url.href, type, icon: text(value.icon || '🤖', 8) || '🤖' } };
  }

  function normalizeNode(raw, providerKeys = []) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !NODE_TYPES.has(raw.type)) return null;
    const source = raw.config && typeof raw.config === 'object' && !Array.isArray(raw.config) ? raw.config : {};
    const config = {};
    switch (raw.type) {
      case 'trigger_daily': {
        const t = text(source.time || '08:00', 5);
        config.time = /^([01]\d|2[0-3]):[0-5]\d$/.test(t) ? t : '08:00';
        break;
      }
      case 'generate_prompt':
        config.prompt = text(source.prompt, 12000);
        config.provider = providerKeys.includes(source.provider) ? source.provider : '';
        break;
      case 'fetch_github':
        config.query = text(source.query || 'AI', 200);
        config.count = Math.max(1, Math.min(30, Number.parseInt(source.count, 10) || 10));
        break;
      case 'find_skill':
        config.prompt = text(source.prompt, 500);
        config.count = Math.max(1, Math.min(10, Number.parseInt(source.count, 10) || 3));
        break;
      case 'send_to_provider':
        config.provider = providerKeys.includes(source.provider) ? source.provider : '';
        config.executionMode = 'manual';
        config.browser = BROWSERS.has(source.browser) ? source.browser : 'auto';
        config.timeoutMs = Math.max(30000, Math.min(300000, Number.parseInt(source.timeoutMs, 10) || 180000));
        config.keepBrowserOpen = Boolean(source.keepBrowserOpen);
        break;
      case 'shoutrrr_notify':
        config.platform = text(source.platform, 120);
        config.message = text(source.message, 1000);
        break;
      case 'notify':
        config.message = text(source.message, 1000);
        break;
    }
    const id = text(raw.id, 80).replace(/[^a-zA-Z0-9_-]/g, '') || `node_${Date.now()}`;
    const fallbackLabel = raw.type.replace(/_/g, ' ');
    return { id, type: raw.type, label: text(raw.label || fallbackLabel, 100), config };
  }

  function normalizeWorkflow(raw, options = {}) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const providerKeys = Array.isArray(options.providerKeys) ? options.providerKeys : [];
    const existingIds = options.existingIds instanceof Set ? options.existingIds : new Set(options.existingIds || []);
    const index = Number.isInteger(options.index) ? options.index : 0;
    let id = text(raw.id, 80).replace(/[^a-zA-Z0-9_-]/g, '');
    if (!id || existingIds.has(id)) id = `wf_${Date.now()}_${index}`;
    let uniqueId = id;
    let suffix = 1;
    while (existingIds.has(uniqueId)) uniqueId = `${id}_${suffix++}`;
    id = uniqueId;
    existingIds.add(id);
    const nodeIds = new Set();
    const nodes = (Array.isArray(raw.nodes) ? raw.nodes : []).slice(0, 30)
      .map(node => normalizeNode(node, providerKeys)).filter(Boolean)
      .map((node, nodeIndex) => {
        const baseId = node.id || `node_${nodeIndex}`;
        let uniqueNodeId = baseId;
        let nodeSuffix = 1;
        while (nodeIds.has(uniqueNodeId)) uniqueNodeId = `${baseId}_${nodeSuffix++}`;
        node.id = uniqueNodeId;
        nodeIds.add(uniqueNodeId);
        return node;
      });
    const createdAt = Number(raw.createdAt);
    return {
      id,
      name: text(raw.name || 'Workflow مستورد', 120) || 'Workflow مستورد',
      description: text(raw.description, 600),
      nodes,
      createdAt: Number.isFinite(createdAt) && createdAt > 0 ? createdAt : Date.now(),
      updatedAt: Date.now()
    };
  }

  return { text, isSafeHttpUrl, normalizeApiBaseUrl, normalizeWebllmModel, normalizeProvider, normalizeNode, normalizeWorkflow };
});
