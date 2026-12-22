const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const providers = JSON.parse(fs.readFileSync(path.join(root, 'data/providers.json'), 'utf8')).providers;
const rules = JSON.parse(fs.readFileSync(path.join(root, 'data/router_rules.json'), 'utf8')).rules;

test('توازن وسوم div في index.html وعدم تكرار المعرفات', () => {
  const opens = (html.match(/<div\b/g) || []).length;
  const closes = (html.match(/<\/div>/g) || []).length;
  assert.strictEqual(opens, closes, `div open (${opens}) != close (${closes})`);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]).filter(id => !id.includes('${')); // قوالب JS ليست عناصر HTML فعلية
  assert.strictEqual(new Set(ids).size, ids.length, 'duplicate HTML ids found');
});

test('جميع منصات router_rules.json موجودة في data/providers.json', () => {
  const missing = [...new Set(rules.map(r => r.provider).filter(p => !providers[p]))];
  assert.deepStrictEqual(missing, [], `missing providers: ${missing.join(', ')}`);
});

test('ملف SecurityCore مضمّن قبل app.js في صفحة HTML', () => {
  const linked = /<script src=\"js\/security-core\.js\"><\/script>[\s\S]*?<script src=\"app\.js\"><\/script>/.test(html);
  const bundled = html.indexOf('/* ==== js/security-core.js ==== */') > -1 && html.indexOf('/* ==== js/security-core.js ==== */') < html.indexOf('/* ==== app.js ==== */');
  assert.ok(linked || bundled, 'SecurityCore must load before app.js (linked or bundled)');
});

test('دوال importWorkflows و exportWorkflows معرّفة في app.js', () => {
  assert.match(appJs, /function importWorkflows\s*\(/);
  assert.match(appJs, /function exportWorkflows\s*\(/);
  assert.match(appJs, /SecurityCore\.normalizeWorkflow/);
});

test('لا توجد معالجات onclick مضمنة أو async شاذة قبل showProgress', () => {
  assert.doesNotMatch(appJs, /\bonclick="/);
  assert.doesNotMatch(appJs, /async\s+function showProgress/);
  assert.doesNotMatch(appJs, /# أمر تثبيت مقترح — راجعه قبل التنفيذ\\\\n/);
});

test('وسوم SEO الأساسية وملفا robots.txt و sitemap.xml موجودة', () => {
  assert.match(html, /name="description"/);
  assert.match(html, /property="og:title"/);
  assert.match(html, /rel="canonical"/);
  assert.match(html, /application\/ld\+json/);
  assert.ok(fs.existsSync(path.join(root, 'robots.txt')));
  assert.ok(fs.existsSync(path.join(root, 'sitemap.xml')));
});

test('استعادة المشروع لا تمسح الملاحظات الإضافية المحفوظة', () => {
  const openBranch = appJs.slice(appJs.indexOf('if (action === "open")'), appJs.indexOf('} else if (action === "rename")'));
  assert.match(openBranch, /extraEl\.value = project\.extraText \|\| ""/);
  assert.match(openBranch, /ATTACHMENTS = \[\]/);
  assert.doesNotMatch(openBranch, /clearAllAttachments\(\)/);
});
