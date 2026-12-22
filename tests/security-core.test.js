const test = require('node:test');
const assert = require('node:assert/strict');
const SecurityCore = require('../js/security-core.js');

test('روابط HTTPS فقط، مع رفض المخططات التنفيذية وبيانات الدخول', () => {
  assert.equal(SecurityCore.isSafeHttpUrl('https://github.com/org/repo'), true);
  assert.equal(SecurityCore.isSafeHttpUrl('http://localhost:11434'), false);
  assert.equal(SecurityCore.isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(SecurityCore.isSafeHttpUrl('data:text/html,test'), false);
  assert.equal(SecurityCore.isSafeHttpUrl('https://user:pass@example.com'), false);
});

test('عنوان API يفرض HTTPS خارج الشبكة المحلية ويسمح بخدمات localhost', () => {
  assert.equal(SecurityCore.normalizeApiBaseUrl('https://api.example.com/v1').ok, true);
  assert.equal(SecurityCore.normalizeApiBaseUrl('http://localhost:11434/v1').ok, true);
  assert.equal(SecurityCore.normalizeApiBaseUrl('http://192.168.1.20:1234/v1').ok, true);
  assert.equal(SecurityCore.normalizeApiBaseUrl('http://api.example.com/v1').ok, false);
  assert.equal(SecurityCore.normalizeApiBaseUrl('https://user:pw@example.com/v1').ok, false);
  assert.equal(SecurityCore.normalizeApiBaseUrl('https://api.example.com/v1?x=1').ok, false);
});

test('مزوّد المنصة يقبل HTTPS فقط وينظّف الأنواع والحقول', () => {
  assert.equal(SecurityCore.normalizeProvider('unsafe', { title: 'Bad', url: 'javascript:alert(1)' }), null);
  assert.equal(SecurityCore.normalizeProvider('plain', { title: 'Bad', url: 'http://example.com' }), null);
  const p = SecurityCore.normalizeProvider('my provider', { title: '<b>Demo</b>', url: 'https://example.com', type: 'unknown', icon: '🤖🤖🤖🤖🤖🤖🤖🤖🤖' });
  assert.ok(p);
  assert.equal(p.key, 'myprovider');
  assert.equal(p.provider.type, 'text');
  assert.equal(p.provider.url, 'https://example.com/');
});

test('استيراد Workflow ينظّف العقد ويحدد الحدود ويمنع المعرّفات المتكررة', () => {
  const ids = new Set(['duplicate']);
  const wf = SecurityCore.normalizeWorkflow({
    id: 'duplicate', name: '  <b>Workflow</b> ', description: 'x'.repeat(800),
    nodes: [
      { id: 'n1', type: 'fetch_github', config: { query: 'q'.repeat(500), count: 999 } },
      { id: 'n2', type: 'send_to_provider', config: { provider: 'not-real', browser: 'playwright-chromium', timeoutMs: 999999 } },
      { id: 'n3', type: 'run_shell', config: { command: 'rm -rf /' } },
      { id: 'n1', type: 'notify', config: { message: 'hello' } },
      { id: 'n4', type: 'notify', config: { message: 'again' } }
    ]
  }, { providerKeys: ['chatgpt'], existingIds: ids, index: 2 });
  assert.ok(wf);
  assert.notEqual(wf.id, 'duplicate');
  assert.ok(wf.name.length <= 120);
  assert.ok(wf.description.length <= 600);
  assert.equal(wf.nodes.length, 4);
  assert.equal(new Set(wf.nodes.map(node => node.id)).size, wf.nodes.length);
  assert.equal(wf.nodes[0].config.count, 30);
  assert.equal(wf.nodes[1].config.provider, '');
  assert.equal(wf.nodes[1].config.browser, 'auto');
  assert.equal(wf.nodes[1].config.timeoutMs, 300000);
  assert.equal(ids.has(wf.id), true);
});

test('استيراد غير صالح أو نوع عقدة غير معروف يتم رفضه', () => {
  assert.equal(SecurityCore.normalizeWorkflow(null), null);
  assert.equal(SecurityCore.normalizeNode({ type: 'execute_javascript', config: { code: 'alert(1)' } }), null);
  const wf = SecurityCore.normalizeWorkflow({ nodes: Array(40).fill({ type: 'trigger_manual' }) });
  assert.equal(wf.nodes.length, 30);
});

test('موديل WebLLM يقتصر على قائمة النماذج المدعومة', () => {
  assert.equal(SecurityCore.normalizeWebllmModel('Phi-3.5-mini-instruct-q4f16_1-MLC'), 'Phi-3.5-mini-instruct-q4f16_1-MLC');
  assert.equal(SecurityCore.normalizeWebllmModel('https://attacker.invalid/model'), 'Llama-3.2-1B-Instruct-q4f16_1-MLC');
});

test('كل مزودي البيانات الافتراضيين يمرون من تطبيع HTTPS دون إسقاط', () => {
  const catalog = require('../data/providers.json');
  const entries = Object.entries(catalog.providers || catalog);
  assert.ok(entries.length >= 50, 'expected at least 50 provider records');
  const rejected = entries.filter(([key, value]) => !SecurityCore.normalizeProvider(key, value));
  assert.deepEqual(rejected.map(([key]) => key), []);
});
