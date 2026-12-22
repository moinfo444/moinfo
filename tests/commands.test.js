const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const PC = require('../js/prompt-core.js');

const cmds = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/commands.json'), 'utf8')).commands;

test('data/commands.json يحتوي على 50 اختصاراً صالحاً دون تكرار', () => {
  assert.strictEqual(cmds.length, 50);
  assert.strictEqual(new Set(cmds.map(c => c.id)).size, 50);
  for (const c of cmds) {
    assert.ok(c.id && c.title && c.category && c.benefit && c.ar && c.en, `missing field on ${c.id}`);
    assert.ok(Array.isArray(c.platforms) && c.platforms.length >= 1, `missing platforms on ${c.id}`);
    assert.ok(c.platform_label, `missing platform_label on ${c.id}`);
  }
});

test('extractCommands يستخرج /devil ويدمج عدة اختصارات ويتجاهل الروابط', () => {
  const res = PC.extractCommands('قيّم متجري https://example.com/seo /devil /steps /table', cmds);
  assert.deepStrictEqual(res.found.map(c => c.id), ['devil', 'steps', 'table']);
  assert.match(res.cleanText, /https:\/\/example\.com\/seo/);
  assert.doesNotMatch(res.cleanText, /\/devil/);
});

test('expandCommands يدعم العربية والإنجليزية ووضعي expanded و hybrid', () => {
  const devil = cmds.filter(c => c.id === 'devil');
  const arExp = PC.expandCommands(devil, 'ar', 'expanded').join('\n');
  assert.match(arExp, /محامي الشيطان/);
  const enExp = PC.expandCommands(devil, 'en', 'expanded').join('\n');
  assert.match(enExp, /devil's advocate/i);
  const hyb = PC.expandCommands(devil, 'ar', 'hybrid').join('\n');
  assert.match(hyb, /\/devil —/);
});

test('PromptCore.build يدمج تعليمات الاختصارات تلقائياً داخل البرومت', () => {
  const out = PC.build({
    lang: 'ar',
    dialect: 'sa',
    task: 'خطة إطلاق متجر عطور /devil /store /roadmap',
    platform: 'Anthropic Claude (كلود)',
    domain: 'تسويق وSEO',
    commands: cmds,
    commandMode: 'expanded'
  });
  assert.match(out, /توجيهات الأوامر المفعّلة/);
  assert.match(out, /محامي الشيطان/);
  assert.match(out, /سلة/);
  assert.match(out, /30 يوماً/);
});
