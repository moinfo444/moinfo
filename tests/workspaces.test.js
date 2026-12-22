const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const designCmds = JSON.parse(fs.readFileSync(path.join(root, 'data/design_commands.json'), 'utf8')).commands;
const wsData = JSON.parse(fs.readFileSync(path.join(root, 'data/workspaces.json'), 'utf8')).workspaces;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('data/design_commands.json يحتوي على 50 اختصار تصميم ومونتاج وجرافيك دون تكرار', () => {
  assert.strictEqual(designCmds.length, 50);
  assert.strictEqual(new Set(designCmds.map(c => c.id)).size, 50);
  for (const c of designCmds) {
    assert.ok(c.id && c.title && c.category && c.benefit && c.ar && c.en, `missing field on ${c.id}`);
    assert.ok(c.platform_label, `missing platform_label on ${c.id}`);
  }
});

test('data/workspaces.json يغطي التخصصات المستقلة الأربعة الجديدة', () => {
  for (const id of ['designTab', 'webdevTab', 'appsTab', 'eduTab']) {
    assert.ok(wsData[id], `missing workspace ${id}`);
    assert.ok(Array.isArray(wsData[id].templates) && wsData[id].templates.length >= 3, `missing templates on ${id}`);
    assert.ok(Array.isArray(wsData[id].quickCommands) && wsData[id].quickCommands.length >= 6, `missing quickCommands on ${id}`);
  }
  assert.strictEqual(wsData.designTab.commandSource, 'design');
});

test('جميع أزرار التبويبات في index.html تطابق أقسام موجودة', () => {
  const tabs = [...html.matchAll(/data-tab="([^"]+)"/g)].map(m => m[1]).filter(t => /^\w+$/.test(t));
  for (const t of tabs) {
    assert.match(html, new RegExp(`id="${t}"`), `missing panel for data-tab=${t}`);
  }
  for (const required of ['startTab', 'chatTab', 'designTab', 'marketingTab', 'webdevTab', 'appsTab', 'eduTab']) {
    assert.ok(tabs.includes(required), `missing nav button for ${required}`);
  }
});
