const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const mainHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const vcHtml = fs.readFileSync(path.join(root, 'virtual-company', 'index.html'), 'utf8');

test('تبويب الشركات الافتراضية مدمج في index.html و Service Worker', () => {
  assert.match(mainHtml, /data-tab="virtualCompanyTab"/);
  assert.match(mainHtml, /id="virtualCompanyTab"/);
  assert.match(mainHtml, /id="vcFrame"/);
  assert.match(sw, /virtual-company\/index\.html/);
});

test('الشركات الافتراضية الثلاث موجودة (AI Company OS، Google Software Studio، Adobe Creative Studio)', () => {
  assert.match(vcHtml, /ws_general/);
  assert.match(vcHtml, /ws_google/);
  assert.match(vcHtml, /ws_adobe/);
  assert.match(vcHtml, /GOOGLE_ENG_EMPLOYEES/);
  assert.match(vcHtml, /ADOBE_CREATIVE_EMPLOYEES/);
  assert.match(vcHtml, /Google Software Studio/);
  assert.match(vcHtml, /Adobe Creative Studio/);
});

test('أمان مفاتيح API: محلية فقط ومعزولة عن النسخ الاحتياطي وتخزين الشركات', () => {
  assert.match(vcHtml, /keyStorageMode='session'/);
  assert.match(vcHtml, /delete clean\.set\.keys/);
  assert.match(vcHtml, /delete clean\.set\.webhookToken/);
  assert.match(vcHtml, /delete merged\.set\.keys/);
  assert.match(vcHtml, /wipeLocalKeys/);
  assert.match(vcHtml, /Content-Security-Policy/);
  assert.match(vcHtml, /name="referrer" content="no-referrer"/);
});

test('فحص أمني ثابت لـ virtual-company/index.html: لا eval ولا new Function ولا document.write ولا مفاتيح مضمّنة', () => {
  assert.doesNotMatch(vcHtml, /\beval\s*\(/);
  assert.doesNotMatch(vcHtml, /new\s+Function\s*\(/);
  assert.doesNotMatch(vcHtml, /document\.write\s*\(/);
  assert.doesNotMatch(vcHtml, /\bonclick="/);
  assert.doesNotMatch(vcHtml, /AIza[0-9A-Za-z_-]{20,}/);
  assert.doesNotMatch(vcHtml, /sk-[0-9A-Za-z]{20,}/);
  assert.match(vcHtml, /function csvSafeCell\(/);
  assert.match(vcHtml, /function isSafeUrl\(/);
  assert.match(vcHtml, /const safeColor\s*=/);
});

test('إصلاح خطأ استعادة النسخة الاحتياطية في virtual-company/index.html', () => {
  const rsIdx = vcHtml.indexOf("$('#rsF').onchange=");
  assert.ok(rsIdx > -1);
  const block = vcHtml.slice(rsIdx, rsIdx + 800);
  assert.doesNotMatch(block, /DOMContentLoaded/);
  assert.match(block, /renderOffice\(\)/);
  assert.match(block, /renderChat\(\)/);
});

test('بنية JavaScript صالحة داخل virtual-company/index.html', () => {
  const m = vcHtml.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(m, 'script block missing');
  // التحقق من عدم وجود أخطاء نحوية عبر Node vm
  const vm = require('node:vm');
  assert.doesNotThrow(() => new vm.Script(m[1]));
});

test('شركة المحاسبة و ERP وقائمة الدول العربية (16 دولة) مدمجة وتعمل بنجاح', () => {
  assert.match(vcHtml, /ws_accounting/);
  assert.match(vcHtml, /ACCOUNTING_ERP_EMPLOYEES/);
  assert.match(vcHtml, /ARAB_COUNTRIES/);
  assert.match(vcHtml, /acctCountrySelect/);
  assert.match(vcHtml, /acctErpSelect/);
  assert.match(mainHtml, /id="vcLoadAcctBtn"/);
  for (const code of ['SA', 'EG', 'AE', 'KW', 'QA', 'BH', 'OM', 'JO', 'MA', 'DZ', 'TN', 'IQ', 'LY', 'SD', 'LB', 'PS']) {
    assert.match(vcHtml, new RegExp(`\\b${code}:\\s*\\{name:`), `missing country ${code}`);
  }
});

test('تحصينات v2.9.2: fetch timeout ورفع الملفات ومنع تكرار IDs وCSP الرئيسية وbackend', () => {
  const srv = fs.readFileSync(path.join(root, 'backend', 'server.js'), 'utf8');
  assert.match(vcHtml, /function fetchWithTimeout\(/);
  assert.match(vcHtml, /MAX_UPLOAD_BYTES/);
  assert.match(vcHtml, /const usedIds=new Set\(\)/);
  assert.match(vcHtml, /id="confirmDlg"/);
  assert.doesNotMatch(vcHtml, /\bconfirm\('/);
  assert.match(mainHtml, /http-equiv="Content-Security-Policy"/);
  assert.match(mainHtml, /name="referrer" content="no-referrer"/);
  const httpUtils = fs.readFileSync(path.join(root, 'backend', 'modules', 'http-utils.js'), 'utf8');
  assert.match(srv, /new URL\(req\.url/);
  assert.match(httpUtils, /statusCode = 413/);
  assert.match(srv, /429/);
  assert.match(srv, /browserBusy/);
  assert.match(sw, /try \{ u = new URL\(r\.url\); \}/);
});

test('تحديث v2.9.3: فصل سماك المحاسبي (SMACC) عن أونيكس برو وإضافة ملفات تعريف أنظمة ERP', () => {
  assert.match(vcHtml, /<option value="SMACC">سماك المحاسبي \(SMACC\)<\/option>/);
  assert.match(vcHtml, /<option value="Onyx Pro">أونيكس برو \(Onyx Pro — يمن سوفت\)<\/option>/);
  assert.doesNotMatch(vcHtml, /<option value="SMACC \/ أونيكس برو">/);
  assert.match(vcHtml, /const ERP_SYSTEM_PROFILES = \{/);
  assert.match(vcHtml, /https:\/\/smacc\.com\//);
  assert.match(vcHtml, /id="erpProfileStrip"/);
  assert.match(vcHtml, /id="erpQuickTaskBtn"/);
  assert.match(vcHtml, /function normalizeErpName\(/);
  assert.match(vcHtml, /ZATCA المرحلة 2/);
  // التحقق من إصلاح خطأ buildDemoReply المكرر (عدم وجود has غير المعرّفة داخل buildDemoReply)
  const bdrIdx = vcHtml.indexOf('function buildDemoReply(');
  const bdrEnd = vcHtml.indexOf('async function ask(');
  assert.ok(bdrIdx > -1 && bdrEnd > bdrIdx);
  assert.doesNotMatch(vcHtml.slice(bdrIdx, bdrEnd), /if\(has\(/);
  assert.match(sw, /moinfo-v2\.9\.\d+/);
});

test('تحديث v2.9.4: إصلاح 404 (.nojekyll + فحص المسار + بديل محلي) وإضافة التجارة والعيادات والعقارات', () => {
  const fs2 = require('node:fs');
  const appJs = fs2.readFileSync(path.join(root, 'app.js'), 'utf8');
  assert.ok(fs2.existsSync(path.join(root, '.nojekyll')), '.nojekyll missing');
  assert.match(mainHtml, /id="vcErrorBox"/);
  assert.match(mainHtml, /id="vcRetryBtn"/);
  assert.match(mainHtml, /id="vcLocalPickBtn"/);
  assert.match(mainHtml, /form-action 'self'/);
  assert.match(mainHtml, /id="vcLoadEcomBtn"/);
  assert.match(mainHtml, /id="vcLoadClinicsBtn"/);
  assert.match(mainHtml, /id="vcLoadReBtn"/);
  assert.match(vcHtml, /ws_ecommerce/);
  assert.match(vcHtml, /ws_clinics/);
  assert.match(vcHtml, /ws_realestate/);
  assert.match(vcHtml, /ECOMMERCE_EMPLOYEES/);
  assert.match(vcHtml, /CLINICS_EMPLOYEES/);
  assert.match(vcHtml, /REALESTATE_EMPLOYEES/);
  assert.match(sw, /moinfo-v2\.9\.\d+/);
  assert.doesNotMatch(appJs, /\?\? \?\?/);
});

test('تحديث v2.9.5: النسخة المدمجة التلقائية (vcEmbeddedB64) تمنع خطأ 404 حتى عند رفع index.html وحده', () => {
  const m = mainHtml.match(/<script type="text\/plain" id="vcEmbeddedB64">([A-Za-z0-9+/=]+)<\/script>/);
  assert.ok(m, 'vcEmbeddedB64 missing');
  const decoded = Buffer.from(m[1], 'base64').toString('utf8');
  assert.match(decoded, /ws_general/);
  assert.match(decoded, /ws_accounting/);
  assert.match(decoded, /ws_ecommerce/);
  assert.match(decoded, /ws_clinics/);
  assert.match(decoded, /ws_realestate/);
  assert.match(decoded, /https:\/\/smacc\.com\//);
  assert.match(mainHtml, /function loadEmbeddedFallback\(/);
  assert.match(sw, /moinfo-v2\.9\.\d+/);
});

test('تحديث نموذج Gemini الافتراضي إلى gemini-3.5-flash-lite', () => {
  assert.match(vcHtml, /gemini-3\.5-flash-lite/);
  assert.match(vcHtml, /g:\s*'gemini-3\.5-flash-lite'/);
  assert.match(vcHtml, /\|\|\s*'gemini-3\.5-flash-lite'/);
  const m = mainHtml.match(/<script type="text\/plain" id="vcEmbeddedB64">([A-Za-z0-9+/=]+)<\/script>/);
  assert.ok(m);
  const decoded = Buffer.from(m[1], 'base64').toString('utf8');
  assert.match(decoded, /gemini-3\.5-flash-lite/);
});

test('تحديث v2.9.7: تبويب السيرة الذاتية ATS والإنفوجرافيك، ضغط واجهة الشركات، وإصلاحات الأمان', () => {
  assert.match(mainHtml, /class="tab-btn" data-tab="cvAtsTab"/);
  assert.match(mainHtml, /class="tab-btn" data-tab="cvInfoTab"/);
  assert.match(mainHtml, /id="cvAtsTab"/);
  assert.match(mainHtml, /id="cvInfoTab"/);
  assert.match(mainHtml, /id="cvAtsFrame"/);
  assert.match(mainHtml, /id="cvInfoFrame"/);
  assert.match(mainHtml, /id="analyzerFrame"[^>]*sandbox="/);
  assert.match(mainHtml, /id="shareTemplateLink"[^>]*rel="noopener noreferrer"/);
  assert.match(vcHtml, /id="erpDetailsToggle"/);
  assert.match(vcHtml, /flex-wrap:nowrap;overflow-x:auto;padding:6px 12px/);
});

test('تحديث v2.9.8: دمج السيرة الذاتية ATS والإنفوجرافيك فقط من eltawfer-main مع نسخة مدمجة', () => {
  const fs2 = require('node:fs');
  const cvStudio = fs2.readFileSync(path.join(root, 'cv-studio', 'index.html'), 'utf8');
  assert.doesNotMatch(cvStudio, /document\.write\s*\(/);
  assert.match(cvStudio, /data-tab="ats"/);
  assert.match(cvStudio, /data-tab="cv"/);
  assert.match(cvStudio, /let workspaceTab="cv"/);
  assert.doesNotMatch(cvStudio, /<button type="button" data-tab="teacher">/);
  assert.doesNotMatch(cvStudio, /<button type="button" data-tab="evidence">/);
  assert.match(sw, /cv-studio\/index\.html/);
  const m = mainHtml.match(/<script type="text\/plain" id="cvEmbeddedB64">([A-Za-z0-9+/=]+)<\/script>/);
  assert.ok(m, 'cvEmbeddedB64 missing');
  const dec = Buffer.from(m[1], 'base64').toString('utf8');
  assert.match(dec, /data-tab="ats"/);
  assert.match(dec, /data-tab="cv"/);
});

test('تحديث v2.9.10: إعادة المحاولة والتبديل التلقائي لنماذج Gemini عند خطأ 503/429 وتنسيق الأخطاء بالعربية', () => {
  assert.match(vcHtml, /const gemWithFallback=async/);
  assert.match(vcHtml, /const isTransientErr=/);
  assert.match(vcHtml, /const formatErrMsg=/);
  assert.match(vcHtml, /unicode-bidi:plaintext/);
});

test('تحديث v2.9.11: توسيع المحادثة والمحاسبة، تحسين السيرة الذاتية + CSP، وتبويب API المجانية والمفتوحة', () => {
  assert.match(vcHtml, /id="toggleAsideBtn"/);
  assert.match(vcHtml, /id="focusChatBtn"/);
  assert.match(vcHtml, /data-copy-idx=/);
  assert.match(vcHtml, /data-save-idx=/);
  assert.match(vcHtml, /data-expand-idx=/);
  assert.match(vcHtml, /body\.in-chat \.country-bar\.on/);
  const fs2 = require('node:fs');
  const cvStudio = fs2.readFileSync(path.join(root, 'cv-studio', 'index.html'), 'utf8');
  assert.match(cvStudio, /http-equiv="Content-Security-Policy"/);
  assert.match(cvStudio, /id="cv-studio-polish-v2911"/);
  assert.match(mainHtml, /class="tab-btn" data-tab="freeApiHubTab"/);
  assert.match(mainHtml, /id="freeApiHubTab"/);
  assert.match(mainHtml, /https:\/\/github\.com\/topics\/free-api/);
  assert.match(mainHtml, /id="faTestBtn"/);
  assert.match(mainHtml, /id="faApplyVcBtn"/);
  assert.match(mainHtml, /id="faGenFetchBtn"/);
  assert.match(mainHtml, /id="faGenPythonBtn"/);
  assert.match(mainHtml, /id="faGenCurlBtn"/);
  assert.match(sw, /moinfo-v2\.9\.\d+/);
});

test('تحديث v2.9.12: تصدير CSV/Excel، دليل المهام المحاسبية والمالية، والتطوير الذاتي للموظفين', () => {
  assert.match(vcHtml, /data-csv-idx=/);
  assert.match(vcHtml, /id="acctOpsBtn"/);
  assert.match(vcHtml, /id="selfDevBtn"/);
  assert.match(vcHtml, /id="acctAndSelfDevScript"/);
  assert.match(vcHtml, /e\.learnedSkills/);
  assert.match(vcHtml, /ROLE_UPGRADE_PACKS/);
  assert.match(vcHtml, /ACCT_CATEGORIES/);
  assert.match(vcHtml, /calcVat/);
  assert.match(sw, /moinfo-v2\.9\.\d+/);
});

test('تحديث v2.9.13: هيكل شركة البرمجة (17 فرداً في 5 أقسام) وقسم الإبداع والإنتاج المرئي في شركة الجرافيك', () => {
  assert.match(vcHtml, /'g_ceo'/);
  assert.match(vcHtml, /'g_cto'/);
  assert.match(vcHtml, /'g_ml'/);
  assert.match(vcHtml, /'g_ai_int'/);
  assert.match(vcHtml, /'g_data'/);
  assert.match(vcHtml, /'g_ux'/);
  assert.match(vcHtml, /'g_fe'/);
  assert.match(vcHtml, /'g_mob'/);
  assert.match(vcHtml, /'g_be1'/);
  assert.match(vcHtml, /'g_be2'/);
  assert.match(vcHtml, /'g_devops'/);
  assert.match(vcHtml, /'g_qa'/);
  assert.match(vcHtml, /'g_pm'/);
  assert.match(vcHtml, /'g_scrum'/);
  assert.match(vcHtml, /'g_sales'/);
  assert.match(vcHtml, /'g_mkt'/);
  assert.match(vcHtml, /'g_cs'/);
  assert.match(vcHtml, /'a_pkg'/);
  assert.match(vcHtml, /'a_prepress'/);
  assert.match(vcHtml, /Dropshipping طباعي/);
  assert.match(vcHtml, /Die-lines/);
  assert.match(sw, /moinfo-v2\.9\.\d+/);
});

test('تحديث v2.9.14: فصل السيرة الذاتية إلى تبويبين مستقلين (ATS والإنفوجرافيك)', () => {
  assert.match(mainHtml, /js\/dual-cv-tabs\.js/);
  assert.match(fs.readFileSync(path.join(root, 'js', 'dual-cv-tabs.js'), 'utf8'), /cv-studio\/index\.html/);
  assert.match(mainHtml, /id="cvInfoFullLink" href="\.\/cv-studio\/index\.html#cv"/);
  assert.match(mainHtml, /id="cvSwitchToInfoBtn"/);
  assert.match(mainHtml, /id="cvSwitchToAtsBtn"/);
  assert.match(sw, /moinfo-v2\.9\.\d+/);
});

test('تحديث v2.9.15: إصلاح استيرادات browser-controller وتأمين Gemini header ومولّد الأكواد وتوحيد الإصدار', () => {
  const fs2 = require('node:fs');
  const bc = fs2.readFileSync(path.join(root, 'backend', 'local-agent', 'browser-controller.js'), 'utf8');
  assert.match(bc, /require\('node:fs'\)/);
  assert.match(bc, /require\('node:os'\)/);
  assert.match(bc, /require\('node:path'\)/);
  assert.doesNotMatch(mainHtml, /\?key=/);
  assert.doesNotMatch(fs2.readFileSync(path.join(root, 'js', 'free-api-hub.js'), 'utf8'), /\?key=/);
  assert.doesNotMatch(vcHtml, /\?key=/);
  assert.match(fs2.readFileSync(path.join(root, 'js', 'free-api-hub.js'), 'utf8'), /x-goog-api-key/);
  assert.match(fs2.readFileSync(path.join(root, 'js', 'free-api-hub.js'), 'utf8'), /function shQuote\(/);
  assert.match(fs2.readFileSync(path.join(root, 'js', 'free-api-hub.js'), 'utf8'), /function safeModel\(/);
  assert.match(fs2.readFileSync(path.join(root, 'js', 'free-api-hub.js'), 'utf8'), /sessionStorage\.removeItem\('aicos_session_api_keys_v4'\)/);
  assert.match(fs2.readFileSync(path.join(root, 'js', 'free-api-hub.js'), 'utf8'), /localStorage\.removeItem\('aicos_local_api_keys_v4'\)/);
  assert.match(mainHtml, /id="faSearchInput"/);
  const pkg = JSON.parse(fs2.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.match(sw, new RegExp('moinfo-v' + pkg.version.replace(/\./g, '\\.')));
});

test('تحديث v2.9.16: إصلاح تنسيق المحلل الذكي Pro (CSP لـ Tailwind/Chart.js/Fontsource + SVG + fallback)', () => {
  const fs2 = require('node:fs');
  const ma = fs2.readFileSync(path.join(root, 'marketing-analyzer', 'index.html'), 'utf8');
  assert.match(mainHtml, /https:\/\/cdn\.tailwindcss\.com/);
  assert.match(mainHtml, /https:\/\/cdn\.jsdelivr\.net/);
  assert.match(ma, /width="20" height="20"/);
  assert.match(ma, /Offline\/CSP-safe fallback/);
  const pkg = JSON.parse(fs2.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.match(sw, new RegExp('moinfo-v' + pkg.version.replace(/\./g, '\\.')));
});

test('تحديث v2.9.17: محلل المنتجات الذكي قسم رئيسي مستقل وكل شركة افتراضية قسم مستقل في القائمة الجانبية', () => {
  assert.match(mainHtml, /class="tab-btn" data-tab="productAnalyzerTab"/);
  assert.match(mainHtml, /id="productAnalyzerTab"/);
  const mkStart = mainHtml.indexOf('id="marketingTab"');
  const mkEnd = mainHtml.indexOf('<div class="tab-panel"', mkStart + 10);
  const mkSlice = mkEnd > mkStart ? mainHtml.slice(mkStart, mkEnd) : mainHtml.slice(mkStart);
  assert.doesNotMatch(mkSlice, /id="analyzerCard"/);
  for (const h of ['general','google','adobe','accounting','ecommerce','clinics','realestate']) {
    assert.match(mainHtml, new RegExp('data-vc-hash="' + h + '"'));
  }
  const fs2 = require('node:fs');
  const pkg = JSON.parse(fs2.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.match(sw, new RegExp('moinfo-v' + pkg.version.replace(/\./g, '\\.')));
});

test('تحديث v2.9.18: مؤشر المزوّد النشط، Fallback 429، فاحص الشذوذ المحاسبي، ATS Match، الصوت العربي، وحارس الأسرار', () => {
  const fs2 = require('node:fs');
  const hubJs = fs2.readFileSync(path.join(root, 'js', 'free-api-hub.js'), 'utf8');
  const cvHtml = fs2.readFileSync(path.join(root, 'cv-studio', 'index.html'), 'utf8');
  const maHtml = fs2.readFileSync(path.join(root, 'marketing-analyzer', 'index.html'), 'utf8');
  const providersJson = JSON.parse(fs2.readFileSync(path.join(root, 'data', 'providers.json'), 'utf8'));
  const ciYml = fs2.readFileSync(path.join(root, '.github', 'workflows', 'ci.yml'), 'utf8');

  assert.ok(providersJson.free_api_hub && providersJson.free_api_hub.beginner_providers.gemini);
  assert.match(hubJs, /callProviderWithFallback/);
  assert.match(hubJs, /loadCentralProviders/);
  assert.match(hubJs, /attachArabicVoice/);
  assert.match(vcHtml, /id="vcActiveProviderBadge"/);
  assert.match(vcHtml, /id="acctAuditDlg"/);
  assert.match(vcHtml, /id="vcVoiceBtn"/);
  assert.match(vcHtml, /vcCallWithFallback429/);
  assert.match(vcHtml, /localStorage\.getItem\(LOCAL_KEYS_STORAGE\)/);
  assert.match(cvHtml, /id="cvAtsMatchSection"/);
  assert.match(maHtml, /id="maHooksWaSection"/);
  assert.match(ciYml, /Secret guard/);
  assert.doesNotMatch(mainHtml, /\?key=/);
  assert.doesNotMatch(hubJs, /\?key=/);
  assert.doesNotMatch(vcHtml, /\?key=/);
  assert.equal(fs2.existsSync(path.join(root, 'ROADMAP_API_V2_AR.md')), false);
});

test('تحديث v2.9.19: إصلاحات الفحص الأمني الستة (csvSafeCell، zero innerHTML، ربط providers.json، CSV مقتبس+ضريبة، تطبيع عربي ATS، ومنع تصادم custom_)', () => {
  const fs2 = require('node:fs');
  const hubJs = fs2.readFileSync(path.join(root, 'js', 'free-api-hub.js'), 'utf8');
  const cvHtml = fs2.readFileSync(path.join(root, 'cv-studio', 'index.html'), 'utf8');
  const maHtml = fs2.readFileSync(path.join(root, 'marketing-analyzer', 'index.html'), 'utf8');
  const vcCur = fs2.readFileSync(path.join(root, 'virtual-company', 'index.html'), 'utf8');

  assert.doesNotMatch(hubJs, /\.innerHTML/);
  assert.match(vcCur, /csvSafeCell\(r\.desc\)/);
  assert.match(vcCur, /parseCsvLineSafe/);
  assert.match(vcCur, /id="acctAuditVatMode"/);
  assert.match(vcCur, /loadVcProviderCatalog/);
  assert.match(cvHtml, /function normAr\(/);
  assert.match(cvHtml, /custom_"\+Date\.now\(\)\.toString\(36\)\+"_"\+Math\.random\(\)/);
  assert.doesNotMatch(maHtml, /\?key=/);
});

test('تحديث v2.9.23: مسارات التشغيل الثلاثة (مجاني/VPS/هجين) + ذاكرة ومهارات Hermes + حزمة Docker', () => {
  const fs2 = require('node:fs');
  const vcCur = fs2.readFileSync(path.join(root, 'virtual-company', 'index.html'), 'utf8');
  assert.match(vcCur, /id="hermesHubDlg"/);
  assert.match(vcCur, /value="free_local"/);
  assert.match(vcCur, /value="cloud_vps"/);
  assert.match(vcCur, /value="hybrid"/);
  assert.match(vcCur, /buildHermesContext/);
  assert.match(vcCur, /vcRunSmartHybrid/);
  assert.ok(fs2.existsSync(path.join(root, 'desktop-vps', 'docker-compose.yml')));
  assert.ok(fs2.existsSync(path.join(root, 'desktop-vps', 'start-local-ollama.ps1')));
});

test('تحديث v2.9.24: معالج التثبيت السهل (التالي ← التالي) + SSL/HTTPS عبر Caddy', () => {
  const installer = fs.readFileSync(path.join(root, 'desktop-vps/installer.html'), 'utf8');
  const compose = fs.readFileSync(path.join(root, 'desktop-vps/docker-compose.yml'), 'utf8');
  const caddy = fs.readFileSync(path.join(root, 'desktop-vps/Caddyfile'), 'utf8');
  const setupSh = fs.readFileSync(path.join(root, 'desktop-vps/setup-vps.sh'), 'utf8');
  const vc = fs.readFileSync(path.join(root, 'virtual-company/index.html'), 'utf8');

  assert.match(installer, /nextBtn/);
  assert.match(installer, /prevBtn/);
  assert.match(installer, /sslEnabled/);
  assert.match(installer, /aicos_hermes_state_v1/);
  assert.doesNotMatch(installer, /\beval\s*\(|new\s+Function|document\.write\s*\(|\?key=/);
  assert.match(compose, /caddy:2-alpine/);
  assert.match(compose, /profiles:\s*\["ssl"\]/);
  assert.match(caddy, /reverse_proxy moinfo-web:80/);
  assert.match(setupSh, /--profile ssl/);
  assert.match(vc, /vcInstallerWizardLink/);
  const idxHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(idxHtml, /sidebarInstallerLink/);
  const mB64 = idxHtml.match(/<script type="text\/plain" id="vcEmbeddedB64">([\s\S]*?)<\/script>/);
  assert.ok(mB64, 'vcEmbeddedB64 must exist');
  const decodedVc = Buffer.from(mB64[1].trim(), 'base64').toString('utf8');
  assert.match(decodedVc, /hermesHubDlg/);
  assert.match(decodedVc, /vcInstallerWizardLink/);
});

test('تحديث v2.9.26: ربط الدردشة ask() مباشرة بـ Ollama المحلي دون اشتراط مفتاح API', () => {
  const vc = fs.readFileSync(path.join(root, 'virtual-company/index.html'), 'utf8');
  assert.match(vc, /callLocalOllama/);
  assert.match(vc, /aicos_hermes_state_v1/);
  assert.match(vc, /localEp\+'\/chat\/completions'/);
  assert.match(vc, /hs\.localModel\|\|hs\.model\|\|'qwen2\.5:7b'/);
});

test('تحديث v2.9.27: إصلاح عرض السيرة الذاتية (cvEmbeddedB64 + srcdoc) وزر الرجوع في معالج التثبيت', () => {
  const inst = fs.readFileSync(path.join(root, 'desktop-vps/installer.html'), 'utf8');
  assert.match(inst, /installerBackHomeBtn/);
  assert.match(inst, /href="\.\.\/index\.html"/);
  const idxHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(idxHtml, /setAttribute\('srcdoc'/);
  const mCv = idxHtml.match(/<script type="text\/plain" id="cvEmbeddedB64">([\s\S]*?)<\/script>/);
  assert.ok(mCv, 'cvEmbeddedB64 must exist');
  const decodedCv = Buffer.from(mCv[1].trim(), 'base64').toString('utf8');
  assert.match(decodedCv, /cvAtsMatchSection/);
});

test('تحديث v2.9.28: بنية JavaScript صالحة داخل cv-studio/index.html (إصلاح السطر المكسور)', () => {
  const cv = fs.readFileSync(path.join(root, 'cv-studio/index.html'), 'utf8');
  const scripts = [...cv.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
  scripts.forEach((m, idx) => {
    const tag = m[0].slice(0, m[0].indexOf('>') + 1);
    if (/application\/ld\+json/i.test(tag)) return;
    const code = m[1].trim();
    if (!code) return;
    assert.doesNotThrow(() => new Function(code), 'Syntax error in cv-studio script #' + idx);
  });
});
