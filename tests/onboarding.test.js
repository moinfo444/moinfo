const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');

test('واجهة الإعداد تعرض تنبيهاً أولياً وزر تنزيل وزر تحقق', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const id of ['agentSetupNotice','agentSetupDownloadBtn','agentSetupCheckBtn']) assert.match(html, new RegExp(`id="${id}"`));
  assert.match(html, /لا يمكن للمتصفح تثبيت برامج النظام أو تشغيلها بصمت/);
});

test('الإعداد لا يُعلّم مكتملاً إلا بعد نجاح الاقتران وفحص حالة الوكيل', () => {
  const js = fs.readFileSync(path.join(root, 'backend/local-agent-client.js'), 'utf8');
  assert.match(js, /await pair\(\);const r=await call\('\/v1\/status'\);localStorage\.setItem\(marker,'complete'\)/);
  assert.match(js, /if\(done\).*?pair\(\).*?catch\(\(\)=>status/s);
  assert.doesNotMatch(js, /removeItem\(marker\)/);
});

test('الخادم يوفر اقتراناً مقيداً بمصدر GitHub Pages ويحفظ الرمز محلياً', () => {
  const server = fs.readFileSync(path.join(root, 'backend/server.js'), 'utf8');
  const auth = fs.readFileSync(path.join(root, 'backend/modules/auth.js'), 'utf8');
  const httpUtils = fs.readFileSync(path.join(root, 'backend/modules/http-utils.js'), 'utf8');
  assert.match(server, /require\('\.\/modules\/auth'\)/);
  assert.match(server, /require\('\.\/modules\/http-utils'\)/);
  assert.match(auth, /TOKEN_FILE\s*=.*agent-token/);
  assert.match(server, /(?:req\.url|pathname)\s*===\s*'\/v1\/pair'/);
  assert.match(server, /!isAllowedOrigin\(origin\)/);
  assert.match(httpUtils, /Access-Control-Allow-Private-Network/);
});

test('ملف الإعداد يثبت المتطلبات المحددة فقط ويضيف تشغيل Windows التلقائي', () => {
  const ps = fs.readFileSync(path.join(root, 'backend/setup-windows.ps1'), 'utf8');
  assert.match(ps, /NodeJS\.LTS/);
  assert.match(ps, /npm install --no-audit --no-fund/);
  assert.match(ps, /playwright install chromium/);
  assert.match(ps, /GetFolderPath\('Startup'\)/);
  assert.match(ps, /local-agent\/browser-controller\.js/);
  assert.match(ps, /MoinfoAIPro\\backend/);
});
