'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const serverJs = fs.readFileSync(path.join(root, 'backend', 'server.js'), 'utf8');
const loggerJs = fs.readFileSync(path.join(root, 'backend', 'modules', 'logger.js'), 'utf8');
const authJs = fs.readFileSync(path.join(root, 'backend', 'modules', 'auth.js'), 'utf8');
const rlJs = fs.readFileSync(path.join(root, 'backend', 'modules', 'rate-limit.js'), 'utf8');
const httpJs = fs.readFileSync(path.join(root, 'backend', 'modules', 'http-utils.js'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('v2.9.19: تقسيم backend/server.js إلى وحدات مستقلة وتشديد /v1/pair وسجل التدقيق', () => {
  assert.match(serverJs, /require\('\.\/modules\/logger'\)/);
  assert.match(serverJs, /require\('\.\/modules\/auth'\)/);
  assert.match(serverJs, /require\('\.\/modules\/rate-limit'\)/);
  assert.match(serverJs, /require\('\.\/modules\/http-utils'\)/);
  assert.match(serverJs, /MOINFO_MANUAL_PAIR_ONLY/);
  assert.match(serverJs, /sec-fetch-mode.*navigate/);
  assert.match(loggerJs, /delete safeMeta\.token/);
  assert.match(loggerJs, /delete safeMeta\.prompt/);
  assert.match(authJs, /timingSafeEqual/);
  assert.match(rlJs, /PAIR_RATE_LIMIT_MAX/);
  assert.match(httpJs, /'X-Frame-Options': 'DENY'/);
  assert.match(httpJs, /'Referrer-Policy': 'no-referrer'/);
  assert.match(serverJs, new RegExp("version: '" + pkg.version.replace(/\./g, '\\.') + "'"));
  assert.match(sw, new RegExp('moinfo-v' + pkg.version.replace(/\./g, '\\.')));
});

test('v2.9.19: فصل js/free-api-hub.js و js/dual-cv-tabs.js خارج HTML ووجود بصمات SHA-256', () => {
  assert.ok(fs.existsSync(path.join(root, 'js', 'free-api-hub.js')));
  assert.ok(fs.existsSync(path.join(root, 'js', 'dual-cv-tabs.js')));
  assert.ok(fs.existsSync(path.join(root, 'INTEGRITY-SHA256.txt')));
  assert.match(sw, /js\/free-api-hub\.js/);
  assert.match(sw, /js\/dual-cv-tabs\.js/);
});

test('v2.9.20: زر مساعدة (Help) في الترويسة ومركز مساعدة شامل قابل للبحث مع F1 وبدون سكربت مضمّن', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const helpJs = fs.readFileSync(path.join(root, 'js/help-center.js'), 'utf8');
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.match(html, /id="headerHelpBtn"/);
  assert.match(html, /id="helpSearchInput"/);
  assert.match(html, /id="helpExpandAllBtn"/);
  assert.match(html, /id="helpCollapseAllBtn"/);
  assert.match(html, /src="js\/help-center\.js"/);
  assert.match(helpJs, /e\.key === 'F1'/);
  assert.doesNotMatch(helpJs, /innerHTML|eval\s*\(|new\s+Function/);
  assert.match(sw, /js\/help-center\.js/);
  assert.match(sw, new RegExp('moinfo-v' + pkg.version.replace(/\./g, '\\.')));
});
