const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const PACK_FILES = {
  general: 'data/commands.json',
  design: 'data/design_commands.json',
  marketing: 'data/marketing_commands.json',
  webdev: 'data/webdev_commands.json',
  apps: 'data/apps_commands.json',
  edu: 'data/edu_commands.json'
};

test('كل تبويب من التبويبات الستة يملك 50 اختصاراً فريداً (300 إجمالاً) دون أي تعارض', () => {
  const globalIds = new Map();
  for (const [pack, rel] of Object.entries(PACK_FILES)) {
    const data = JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
    assert.ok(Array.isArray(data.commands), `${rel} missing commands array`);
    assert.strictEqual(data.commands.length, 50, `${pack} must have 50 commands, got ${data.commands.length}`);
    for (const c of data.commands) {
      assert.ok(c.id && /^[a-z][a-z0-9_-]*$/i.test(c.id), `invalid id ${c.id} in ${pack}`);
      assert.ok(c.title && c.category && c.benefit && c.ar && c.en && c.platform_label, `incomplete command ${c.id} in ${pack}`);
      assert.ok(Array.isArray(c.platforms) && c.platforms.length > 0, `missing platforms for ${c.id}`);
      const k = c.id.toLowerCase();
      assert.ok(!globalIds.has(k), `CONFLICT: /${k} exists in both ${globalIds.get(k)} and ${pack}`);
      globalIds.set(k, pack);
    }
  }
  assert.strictEqual(globalIds.size, 300, 'Total unique commands must equal 300');
});

test('جميع quickCommands في workspaces.json موجودة داخل حزمة الاختصارات الخاصة بالتبويب نفسه', () => {
  const ws = JSON.parse(fs.readFileSync(path.join(root, 'data/workspaces.json'), 'utf8')).workspaces;
  for (const [id, cfg] of Object.entries(ws)) {
    const packFile = PACK_FILES[cfg.commandSource];
    assert.ok(packFile, `unknown commandSource ${cfg.commandSource} in ${id}`);
    const ids = new Set(JSON.parse(fs.readFileSync(path.join(root, packFile), 'utf8')).commands.map(c => c.id));
    for (const q of cfg.quickCommands) {
      assert.ok(ids.has(q), `quickCommand /${q} in ${id} not found in ${packFile}`);
    }
  }
});

test('فحص أمني ثابت: لا eval أو new Function أو document.write أو onclick أو مفاتيح سرية مضمّنة', () => {
  const jsFiles = [
    'app.js', 'dashboard.js', 'marketing.js', 'extras.js', 'sw.js',
    'js/prompt-core.js', 'js/commands-ui.js', 'js/workspaces-ui.js'
  ];
  for (const rel of jsFiles) {
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.doesNotMatch(src, /\beval\s*\(/, `eval() found in ${rel}`);
    assert.doesNotMatch(src, /new\s+Function\s*\(/, `new Function() found in ${rel}`);
    assert.doesNotMatch(src, /document\.write\s*\(/, `document.write() found in ${rel}`);
    assert.doesNotMatch(src, /\bonclick\s*=/i, `inline onclick= found in ${rel}`);
    assert.doesNotMatch(src, /javascript:/i, `javascript: URI found in ${rel}`);
    assert.doesNotMatch(src, /\bsk-[A-Za-z0-9]{20,}/, `possible hardcoded API key in ${rel}`);
    assert.doesNotMatch(src, /\bAIza[0-9A-Za-z_-]{30,}/, `possible Google API key in ${rel}`);
  }
});

test('فحص Service Worker يغطي جميع ملفات الاختصارات الستة', () => {
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  for (const rel of Object.values(PACK_FILES)) {
    assert.ok(sw.includes(rel), `sw.js SHELL missing ${rel}`);
  }
});
